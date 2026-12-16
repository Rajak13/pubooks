import bcrypt from "bcrypt";
import pool from "./db.js";
import "dotenv/config";

const seedUser = async() => {
    try {
        const plainPassword = process.env.ADMIN_PASSWORD;
        const email = process.env.ADMIN_EMAIL;
        if (!email || !plainPassword) {
            throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
        }
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

        const query = `INSERT INTO users(email, password_hash) VALUES($1,$2) ON CONFLICT (email) DO NOTHING 
        RETURNING user_id, email`;

        const values = [email, hashedPassword];
        const result = await pool.query(query, values);

        if (result.rows.length > 0) {
            console.log("Seeded user:", result.rows[0]);
        } else {
            console.log("User already exists, skipped seeding");
        }
    } catch (err) {
        console.log("Error seeding user", err);
    } finally {
        await pool.end();
    }
};

seedUser();