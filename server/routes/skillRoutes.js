import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// Middleware to verify JWT
const auth = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token, authorization denied" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: "Token is not valid" });
  }
};

// Add / Update Skills
router.post("/", auth, async (req, res) => {
  try {
    const { skills_have, skills_want } = req.body;
    const user = await User.findById(req.user);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (skills_have) user.skills_have = skills_have;
    if (skills_want) user.skills_want = skills_want;

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Skill
router.delete("/:skillType/:skillName", auth, async (req, res) => {
  try {
    const { skillType, skillName } = req.params;
    const user = await User.findById(req.user);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (skillType === "have") user.skills_have = user.skills_have.filter(s => s !== skillName);
    else if (skillType === "want") user.skills_want = user.skills_want.filter(s => s !== skillName);

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Match Users
router.get("/match", auth, async (req, res) => {
  try {
    const { skill } = req.query;
    if (!skill) return res.status(400).json({ message: "Skill query required" });

    const matches = await User.find({
      skills_want: skill,
      _id: { $ne: req.user }
    }).select("name email skills_have skills_want");

    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
