import { validationResult } from "express-validator";
import cloudinary from "../../utils/cloudinary.js";
import Turf from "../../models/turf.model.js";
import chalk from "chalk";
import HomeSlide from "../../models/homeSlide.model.js";
import HomeSlideSetting from "../../models/homeSlideSetting.model.js";

const MAX_HOME_SLIDES = 5;
const DEFAULT_HOME_SLIDE_DURATION = 10;

const getHomeSlideSettings = async () => {
  const settings = await HomeSlideSetting.findOneAndUpdate(
    { key: "home" },
    { $setOnInsert: { durationSeconds: DEFAULT_HOME_SLIDE_DURATION, hiddenDefaultSlideIds: [] } },
    { new: true, upsert: true }
  );

  return {
    durationSeconds: settings.durationSeconds || DEFAULT_HOME_SLIDE_DURATION,
    hiddenDefaultSlideIds: settings.hiddenDefaultSlideIds || [],
  };
};

const normalizeDurationSeconds = (durationSeconds) => {
  const value = Number(durationSeconds);

  if (!Number.isFinite(value)) {
    return null;
  }

  return Math.min(60, Math.max(3, Math.round(value)));
};

const pricingFields = [
  "weekdayMorning",
  "weekdayEvening",
  "weekendMorning",
  "weekendEvening",
];

const normalizeSportType = (sport) =>
  sport?.trim() || null;

const normalizeTurfPayload = (body) => {
  const normalized = { ...body };

  // Handle sportTypes - could come as array or as FormData bracket notation
  let processedSports = [];
  
  // Check for FormData bracket notation: sportTypes[0], sportTypes[1], etc.
  Object.entries(body).forEach(([key, value]) => {
    const sportTypeMatch = key.match(/^sportTypes\[(\d+)\]$/);
    if (sportTypeMatch) {
      const normalizedSport = value?.trim();
      if (normalizedSport) {
        processedSports[Number(sportTypeMatch[1])] = normalizedSport;
      }
      delete normalized[key];
    }
  });

  // If we found sports via bracket notation, use those
  if (processedSports.length > 0) {
    normalized.sportTypes = processedSports.filter(Boolean);
    console.log("   📝 Found sportTypes via bracket notation:", normalized.sportTypes);
  } 
  // Otherwise, check if sportTypes exists as an array in the body
  else if (Array.isArray(body.sportTypes) && body.sportTypes.length > 0) {
    normalized.sportTypes = body.sportTypes
      .map(s => (typeof s === 'string' ? s.trim() : s))
      .filter(Boolean);
    console.log("   📝 Found sportTypes as direct array:", normalized.sportTypes);
  } 
  // Or as a single string
  else if (typeof body.sportTypes === "string") {
    const trimmed = body.sportTypes.trim();
    normalized.sportTypes = trimmed ? [trimmed] : [];
    console.log("   📝 Found sportTypes as string:", normalized.sportTypes);
  }
  // Otherwise keep what's already in normalized
  else if (!normalized.sportTypes) {
    normalized.sportTypes = [];
    console.log("   ⚠️  No sportTypes found in body");
  }

  pricingFields.forEach((field) => {
    const bracketKey = `pricing[${field}]`;
    const dotKey = `pricing.${field}`;
    const value = body[bracketKey] ?? body[dotKey];

    if (value !== undefined) {
      normalized.pricing = {
        ...(normalized.pricing || {}),
        [field]: Number(value),
      };
      delete normalized[bracketKey];
      delete normalized[dotKey];
    } else if (normalized.pricing?.[field] !== undefined) {
      normalized.pricing[field] = Number(normalized.pricing[field]);
    }
  });

  if (normalized.pricePerHour !== undefined) {
    normalized.pricePerHour = Number(normalized.pricePerHour);
  }

  return normalized;
};

export const turfRegister = async (req, res) => {
  const owner = req.owner?.id || req.admin?.id;
  const isAdmin = !!req.admin?.id;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array() });
  }
  if (!req.file) {
    return res
      .status(400)
      .json({ success: false, message: "Turf image is required" });
  }

  const image = req.file.path;
  const turfDetails = normalizeTurfPayload(req.body);

  try {
    // upload the turf image to cloudinary
    const turfImage = await cloudinary.uploader.upload(image, {
      folder: "TurfSpot/turfs",
    });
    const turf = new Turf({
      image: turfImage.secure_url,
      owner,
      ...turfDetails,
    });
    await turf.save();
    return res
      .status(201)
      .json({ success: true, message: "Turf created successfully" });
  } catch (err) {
    console.error(chalk.red(err.message));
    return res.status(500).json({ success: false, message: err.message });
  }
};

// get all turfs by owner id

export const getTurfByOwner = async (req, res) => {
  const ownerId = req.owner?.id || req.admin?.id;
  const isAdmin = !!req.admin?.id;

  try {
    let turfs;
    if (isAdmin) {
      // Admin can see all turfs
      turfs = await Turf.find();
    } else {
      // Owner can only see their turfs
      turfs = await Turf.find({ owner: ownerId });
    }
 
    return res.status(200).json(turfs);
  } catch (err) {
    console.error("Error getting turfs by ownerId", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getHomeSlidesForOwner = async (req, res) => {
  try {
    const [slides, settings] = await Promise.all([
      HomeSlide.find({}).sort({ order: 1, createdAt: -1 }).limit(MAX_HOME_SLIDES),
      getHomeSlideSettings(),
    ]);

    return res.status(200).json({ slides, settings, maxSlides: MAX_HOME_SLIDES });
  } catch (err) {
    console.error("Error getting home slides", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateHomeSlideSettings = async (req, res) => {
  const update = {};

  if (req.body?.durationSeconds !== undefined) {
    const durationSeconds = normalizeDurationSeconds(req.body.durationSeconds);

    if (!durationSeconds) {
      return res.status(400).json({ success: false, message: "Enter a valid duration" });
    }

    update.durationSeconds = durationSeconds;
  }

  if (req.body?.hiddenDefaultSlideIds !== undefined) {
    update.hiddenDefaultSlideIds = Array.isArray(req.body.hiddenDefaultSlideIds)
      ? [...new Set(req.body.hiddenDefaultSlideIds.filter((slideId) => typeof slideId === "string"))]
      : [];
  }

  if (!Object.keys(update).length) {
    return res.status(400).json({ success: false, message: "No slideshow settings provided" });
  }

  try {
    const settings = await HomeSlideSetting.findOneAndUpdate(
      { key: "home" },
      update,
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Slideshow settings updated",
      settings: {
        durationSeconds: settings.durationSeconds,
        hiddenDefaultSlideIds: settings.hiddenDefaultSlideIds || [],
      },
    });
  } catch (err) {
    console.error(chalk.red("Error updating home slide settings:", err.message));
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const addHomeSlide = async (req, res) => {
  const actorId = req.owner?.id || req.admin?.id;

  if (!req.file) {
    return res.status(400).json({ success: false, message: "Slide image is required" });
  }

  try {
    const slideCount = await HomeSlide.countDocuments();

    if (slideCount >= MAX_HOME_SLIDES) {
      return res.status(400).json({
        success: false,
        message: `You can add only ${MAX_HOME_SLIDES} home slideshow images`,
      });
    }

    const uploadedImage = await cloudinary.uploader.upload(req.file.path, {
      folder: "TurfSpot/home-slides",
    });

    const slide = await HomeSlide.create({
      image: uploadedImage.secure_url,
      publicId: uploadedImage.public_id,
      title: req.body?.title || "",
      order: Number(req.body?.order ?? slideCount),
      active: true,
      createdBy: actorId,
    });

    return res.status(201).json({ success: true, message: "Home slide added", slide });
  } catch (err) {
    console.error(chalk.red("Error adding home slide:", err.message));
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteHomeSlide = async (req, res) => {
  const { slideId } = req.params;

  try {
    const slide = await HomeSlide.findById(slideId);
    if (!slide) {
      return res.status(404).json({ success: false, message: "Slide not found" });
    }

    if (slide.publicId) {
      try {
        await cloudinary.uploader.destroy(slide.publicId);
      } catch (cloudinaryError) {
        console.error("Failed to delete slide from Cloudinary:", cloudinaryError.message);
      }
    }

    await HomeSlide.findByIdAndDelete(slideId);
    return res.status(200).json({ success: true, message: "Home slide deleted" });
  } catch (err) {
    console.error(chalk.red("Error deleting home slide:", err.message));
    return res.status(500).json({ success: false, message: err.message });
  }
};

//  edit turf by id

export const editTurfById = async (req, res) => {
  console.log("\n" + "=".repeat(70));
  console.log("🔥🔥🔥 [EDIT TURF] REQUEST RECEIVED 🔥🔥🔥");
  console.log("⏰ Time:", new Date().toISOString());
  
  const owner = req.owner?.id || req.admin?.id;
  const isAdmin = !!req.admin?.id;
  const { id } = req.params;
  
  console.log("👤 Owner ID:", owner);
  console.log("🆔 Turf ID:", id);
  console.log("📋 Body received:", JSON.stringify(req.body).substring(0, 500));

  const turfDetails = normalizeTurfPayload(req.body);
  const { sportTypes, sportsType, ...otherDetails } = turfDetails;

  console.log("📦 After normalization:");
  console.log("  turfDetails.sportTypes:", turfDetails.sportTypes);
  console.log("  extracted sportTypes:", sportTypes);
  console.log("  otherDetails keys:", Object.keys(otherDetails));

  try {
    // Check if turf exists and verify authorization
    const existingTurf = await Turf.findById(id);
    if (!existingTurf) {
      console.error("❌ Turf not found");
      return res
        .status(404)
        .json({ success: false, message: "Turf not found" });
    }
    
    // Authorization: Admin can edit any turf, owner can only edit their own
    if (!isAdmin && existingTurf.owner.toString() !== owner) {
      console.error("❌ Unauthorized to edit turf. Owner:", existingTurf.owner, "Requester:", owner);
      return res
        .status(403)
        .json({ success: false, message: "Unauthorized to edit this turf" });
    }

    console.log("✅ Found existing turf:", existingTurf.name);
    console.log("   Current sportTypes:", existingTurf.sportTypes);

    // Build the update data - use normalized turfDetails directly
    let updatedTurfData = { ...turfDetails };
    
    console.log("💾 About to save with sportTypes:", updatedTurfData.sportTypes);

    // Handle image upload if a new file is provided
    if (req.file) {
      try {
        const turfImage = await cloudinary.uploader.upload(req.file.path, {
          folder: "TurfSpot/turfs",
        });
        updatedTurfData.image = turfImage.secure_url;
        console.log("🖼️  Image uploaded successfully");
      } catch (uploadErr) {
        console.error(chalk.red("Cloudinary upload error:", uploadErr.message));
        return res.status(500).json({ 
          success: false, 
          message: "Failed to upload image" 
        });
      }
    }

    // Update the turf - explicitly set all fields
    const updatedTurf = await Turf.findByIdAndUpdate(
      id,
      { $set: updatedTurfData },
      { new: true, runValidators: true }
    );

    if (!updatedTurf) {
      console.error("❌ Failed to update turf");
      return res.status(500).json({
        success: false,
        message: "Failed to update turf"
      });
    }

    console.log("✅ [SUCCESS] Turf updated!");
    console.log("   Saved sportTypes:", updatedTurf.sportTypes);
    console.log("=".repeat(60));

    const allTurfs = await Turf.find({ owner: owner });
    return res.status(200).json({ 
      success: true, 
      message: "Turf updated successfully", 
      updatedTurf,
      allTurfs 
    });
  } catch (err) {
    console.error(chalk.red("❌ Error in editTurfById:", err.message));
    console.error("Stack:", err.stack);
    console.log("=".repeat(60));
    return res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
};
