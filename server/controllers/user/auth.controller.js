import * as argon2 from "argon2";
import chalk from "chalk";
import User from "../../models/user.model.js";
import { generateUserToken } from "../../utils/generateJwtToken.js";
import { validationResult } from "express-validator";

export const registerUser = async (req, res) => {
  const { name, email, phone, password } = req.body;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array() });
  }

  try {
    const user = await User.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }
    const hashedPassword = await argon2.hash(password);

    const newUser = new User({ name, email, phone, password: hashedPassword });
    await newUser.save();
    const token = generateUserToken(newUser._id);
    const userData = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
    };
    return res
      .status(201)
      .json({ success: true, message: "User created successfully", token, user: userData });
  } catch (err) {
    console.log(chalk.red(err.message));
    return res.status(400).json({ success: false, message: err.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid email" });
    }
    const isPasswordCorrect = await argon2.verify(user.password, password);
    if (!isPasswordCorrect) {
      return res
        .status(400)
        .json({ success: false, message: "Incorrect password" });
    }
    const token = generateUserToken(user._id);
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    };
    return res
      .status(200)
      .json({ success: true, message: "Login successful", token, user: userData });
  } catch (err) {
    console.log(chalk.red(err.message));
    return res.status(400).json({ success: false, message: err.message });
  }
};

const buildUserProfilePayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  bookings: user.bookings || [],
  totalBookings: user.bookings?.length || 0,
});

const resolveUserId = (req) => req.user?.user || req.user?.id;

const handleGetProfile = async (req, res) => {
  try {
    const userId = resolveUserId(req);
    const user = await User.findById(userId).select("name email phone bookings").populate("bookings");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      userData: buildUserProfilePayload(user),
    });
  } catch (err) {
    console.log(chalk.red(err.message));
    return res.status(500).json({ success: false, message: "Error fetching profile" });
  }
};

const handleUpdateProfile = async (req, res) => {
  try {
    const userId = resolveUserId(req);
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and phone are required",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { name, email, phone },
      { new: true, runValidators: true }
    ).select("name email phone bookings").populate("bookings");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      userData: buildUserProfilePayload(user),
    });
  } catch (err) {
    console.log(chalk.red(err.message));
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getUserProfile = handleGetProfile;
export const getProfile = handleGetProfile;
export const updateUserProfile = handleUpdateProfile;
export const updateProfile = handleUpdateProfile;
