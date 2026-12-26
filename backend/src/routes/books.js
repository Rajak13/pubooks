import express from "express";
import pool from "../db.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

router.post("/books", authMiddleware, async(req, res) => {
    const { title, author, cover_url, isbn } = req.body;

    if (!title || !author) {
        return res
            .status(400)
            .json({ message: "Please fill in all the necessary fields" });
    }

    try {
        const result = await pool.query(
            `INSERT into books(title, author, cover_url, isbn) VALUES ($1,$2, $3,$4) RETURNING book_id,title, author, cover_url, isbn`, [title, author, cover_url, isbn],
        );
        return res.status(201).json(result.rows[0]);
    } catch (err) {
        if (err.code === "23505") {
            return res
                .status(409)
                .json({ error: "Book with this ISBN already exists." });
        }
        console.error("Insert book error:", err);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
});

router.get("/books", authMiddleware, async(req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM books`);

        return res.status(200).json(result.rows);
    } catch (err) {
        return res.status(500).json({ error: "Internal Server Error", err });
    }
});

router.get("/books/:id", authMiddleware, async(req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(`SELECT * FROM books WHERE book_id=$1`, [
            id,
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Book with id not found" });
        }

        return res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

router.patch("/books/:id", authMiddleware, async(req, res) => {
    const { title, author, cover_url, isbn } = req.body;
    const { id } = req.params;

    try {
        const result = await pool.query(
            `UPDATE books SET title= COALESCE($1, title), author = COALESCE($2, author), 
            cover_url= COALESCE($3, cover_url), isbn = COALESCE($4, isbn) WHERE book_id= $5 RETURNING * `, [title, author, cover_url, isbn, id],
        );
        const updatedBook = result.rows[0];

        if (result.rows.length === 0) {
            return res
                .status(404)
                .json({ message: "Book doesnot exist to be updated" });
        }

        return res
            .status(200)
            .json({ message: "Book updated successfully", updatedBook });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

router.delete("/books/:id", authMiddleware, async(req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM books WHERE book_id = $1 RETURNING *`, [id],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Book not found" });
        }

        return res.status(200).json({ message: "Book deleted successfully" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

export default router;