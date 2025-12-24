import express from "express";
import {
  signup,
  signin,
  googleSignIn,
  getUser,
  logout,
} from "../controllers/users.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/googleSignIn", googleSignIn);
router.get("/me", getUser);
router.get("/logout", logout);

export default router;
