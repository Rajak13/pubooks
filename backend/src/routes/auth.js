import express from "express";
import bcrypt from "bcrypt";
import pool from "../db.js";
import jwt from "jsonwebtoken";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

const generateToken = (user) => {
    return jwt.sign({ id: user.user_id, email: user.email },
        process.env.JWT_SECRET, { expiresIn: "1h" },
    );
};
router.post("/login", async(req, res) => {
    const { email, password } = req.body;

    //1.Validate input
    if (!email || !password) {
        return res
            .status(400)
            .json({ error: "Email and password fields are required" });
    }

    //extract the user
    try {
        const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [
            email,
        ]);
        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const token = generateToken(user);
        const isProd = process.env.NODE_ENV === "production";

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: isProd ? "none" : "lax",
            secure: isProd,
            maxAge: 60 * 60 * 1000,
        });
        return res.status(200).json({
            message: "Login Successful",
            user: { id: user.user_id, email: user.email },
        });
    } catch (err) {
        console.log("Login error", err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

router.get("/me", authMiddleware, (req, res) => {
    res.json({ message: "This is a protected route", user: req.user });
});

router.post("/logout", (req, res) => {
    const isProd = process.env.NODE_ENV === "production";
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    });
    res.json({ message: "Logged out successfully" });
});

export default router;