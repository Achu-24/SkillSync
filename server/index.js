import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import skillRoutes from "./routes/skillRoutes.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/skills", skillRoutes);

connectDB();

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => res.send("SkillSync API running ✅"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server Running on http://localhost:${PORT}`));
