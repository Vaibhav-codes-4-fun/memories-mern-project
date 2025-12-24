import argon2 from "argon2";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Utility to generate and set JWT cookie
const generateTokenAndSetCookie = (res, payload) => {
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

  res.cookie("token", token, {
    httpOnly: true,
    secure: false, // ✅ false for localhost
    sameSite: "lax", // ✅ allows localhost:5173 <-> localhost:5000
  });

  return token;
};

// ==================== SIGNUP ====================
export const signup = async (req, res) => {
  const { email, password, confirmPassword, firstName, lastName } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    if (password !== confirmPassword)
      return res.status(400).json({ message: "Passwords do not match" });

    const hashedPassword = await argon2.hash(password);
    const result = await User.create({
      email,
      password: hashedPassword,
      name: `${firstName} ${lastName}`,
    });

    generateTokenAndSetCookie(res, {
      email: result.email,
      id: result._id,
      name: result.name,
    });

    res.status(201).json({ result });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

// ==================== SIGNIN ====================
export const signin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User doesn't exist" });

    const isPasswordCorrect = await argon2.verify(user.password, password);
    if (!isPasswordCorrect)
      return res.status(400).json({ message: "Invalid credentials" });

    generateTokenAndSetCookie(res, {
      email: user.email,
      id: user._id,
      name: user.name,
    });

    res.status(200).json({ result: user });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

// ==================== GOOGLE SIGNIN ====================
export const googleSignIn = async (req, res) => {
  const { credential } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { name, email, sub } = ticket.getPayload();

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, googleId: sub });
    }

    const token = jwt.sign(
      { email: user.email, id: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // ✅ false for localhost
      sameSite: "lax", // ✅ allows localhost:5173 <-> localhost:5000
    });

    res.status(200).json({ result: user });
  } catch (error) {
    console.error("Google sign-in error:", error);
    res.status(500).json({ message: "Google authentication failed" });
  }
};

// ==================== GET USER ====================
export const getUser = async (req, res) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Unauthenticated" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      res.clearCookie("token");
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ result: user });
  } catch (error) {
    console.warn("Invalid token — clearing cookie");
    res.clearCookie("token");
    res.status(401).json({ message: "Unauthenticated" });
  }
};

// ==================== LOGOUT ====================
export const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.status(200).json({ message: "Logged out successfully" });
};
