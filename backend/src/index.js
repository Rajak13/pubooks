import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import "dotenv/config";
import pool from "./db.js";
import authRoutes from "./routes/auth.js";
import bookRoutes from "./routes/books.js";
import reviewRoutes from "./routes/reviews.js";
import subRoutes from "./routes/subscribers.js";

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 4000;
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

app.get("/", (req, res) => {
    res.send("hello");
});

app.get("/health", async(req, res) => {
    try {
        const result = await pool.query(`SELECT $1::text as message`, [
            "Database connection successful",
        ]);
        console.log("Database connection successful");
        res.status(200).json({ ok: true, message: result.rows[0].message });
    } catch (err) {
        console.error("Health check failed", err);
        res.status(500).json({ ok: false, error: "Database connection failed" });
    }
});

app.use("/auth", authRoutes);
app.use("/auth", bookRoutes);
app.use("/", reviewRoutes);
app.use("/", subRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
});