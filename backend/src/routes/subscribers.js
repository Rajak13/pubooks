import express from "express";
import pool from "../db.js";

const router = express.Router();

router.post("/subscribers", async(req, res) => {
    const { email, notify_new_reviews, notify_user_signup } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Enter your mail to subscribe" });
    }

    try {
        const result = await pool.query(
            `INSERT INTO subscribers (email, notify_new_reviews, notify_user_signup)
            VALUES ($1, $2, $3)
            ON CONFLICT (email) DO UPDATE SET
            notify_new_reviews = EXCLUDED.notify_new_reviews,
            notify_user_signup = EXCLUDED.notify_user_signup
            RETURNING *`, [email, Boolean(notify_new_reviews), Boolean(notify_user_signup)],
        );
        const subscriber = result.rows[0];

        return res
            .status(201)
            .json({ message: "A new subscriber joined your service", subscriber });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Intenal Server Error" });
    }
});

export default router;