import { validationResult } from "express-validator";
import cloudinary from "../../utils/cloudinary.js";
import Turf from "../../models/turf.model.js";
import chalk from "chalk";
import Review from "../../models/review.model.js"

const pricingFields = [
  "weekdayMorning",
  "weekdayEvening",
  "weekendMorning",
  "weekendEvening",
];

const normalizeTurfPayload = (body) => {
  const normalized = { ...body };

  const sportTypes = [];
  Object.entries(body).forEach(([key, value]) => {
    const sportTypeMatch = key.match(/^sportTypes\[(\d+)\]$/);
    if (sportTypeMatch) {
      sportTypes[Number(sportTypeMatch[1])] = value;
      delete normalized[key];
    }
  });

  if (sportTypes.length > 0) {
    normalized.sportTypes = sportTypes.filter(Boolean);
  } else if (typeof normalized.sportTypes === "string") {
    normalized.sportTypes = [normalized.sportTypes];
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
  const owner = req.owner.id;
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
  const ownerId = req.owner.id;

  try {
    const turfs = await Turf.find({ owner: ownerId });

    // get all reviews by turf id of owner
    const turfsWithAvgRating = await Promise.all(
      turfs.map(async (turf) => {
        const reviewCount = turf.reviews.length;
        const avgRating =
          reviewCount > 0
            ? await Review.aggregate([
                { $match: { turf: turf._id } },
                { $group: { _id: null, avgRating: { $avg: "$rating" } } },
              ])
            : 0;
        return {
          ...turf.toObject(),
          avgRating: avgRating[0] ? avgRating[0].avgRating : 0,
        };
      })
    );
 
    return res.status(200).json(turfsWithAvgRating);
  } catch (err) {
    console.error("Error getting turfs by ownerId", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

//  edit turf by id

export const editTurfById = async (req, res) => {
  const owner = req.owner.id;
  const { id } = req.params;
  const turfDetails = normalizeTurfPayload(req.body);
  const { sportTypes, sportsType, ...otherDetails } = turfDetails;

  try {
    // Check if turf exists and belongs to owner
    const existingTurf = await Turf.findOne({ owner: owner, _id: id });
    if (!existingTurf) {
      return res
        .status(404)
        .json({ success: false, message: "Turf not found" });
    }

    // Handle sport types
    let updatedSportTypes = sportTypes;
    if (Array.isArray(sportTypes)) {
      updatedSportTypes = sportTypes;
    } else if (sportsType) {
      updatedSportTypes = [...(existingTurf.sportTypes || []), sportsType];
    } else {
      updatedSportTypes = existingTurf.sportTypes || [];
    }

    const updatedTurfData = {
      ...otherDetails,
      sportTypes: updatedSportTypes,
    };

    // Handle image upload if a new file is provided
    if (req.file) {
      try {
        const turfImage = await cloudinary.uploader.upload(req.file.path, {
          folder: "TurfSpot/turfs",
        });
        updatedTurfData.image = turfImage.secure_url;
      } catch (uploadErr) {
        console.error(chalk.red("Cloudinary upload error:", uploadErr.message));
        return res.status(500).json({ 
          success: false, 
          message: "Failed to upload image" 
        });
      }
    }

    // Update the turf
    await Turf.findOneAndUpdate({ owner: owner, _id: id }, updatedTurfData, {
      new: true,
    });

    const allTurfs = await Turf.find({ owner: owner });
    return res.status(200).json({ 
      success: true, 
      message: "Turf updated successfully", 
      allTurfs 
    });
  } catch (err) {
    console.error(chalk.red("Error in editTurfById:", err.message));
    return res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
};
