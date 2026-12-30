import express from "express";
import authMiddleware from "../middleware/auth.js";
import pool from "../db.js";

const router = express.Router();

router.post("/reviews", authMiddleware, async (req, res) => {
  const { book_id, title, slug, content } = req.body;
  const user_id = req.user.id;

  if (!title || !slug || !book_id) {
    return res
      .status(400)
      .json({ message: "Please fill in all necessary fields" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO reviews(book_id, user_id, title, slug, content) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [book_id, user_id, title, slug, content],
    );

    const review = result.rows[0];

    return res.status(201).json({ message: "Review created as draft", review });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Intenal Server Error" });
  }
});
router.patch("/reviews/:id", authMiddleware, async (req, res) => {
  const { title, slug, content, rating } = req.body;
  const { id } = req.params;

  const numRating = Number(rating);
  if (
    rating !== undefined &&
    rating !== null &&
    (Number.isNaN(numRating) || numRating < 0 || numRating > 5)
  ) {
    return res.status(400).json({ message: "Invalid rating" });
  }

  try {
    const result = await pool.query(
      `UPDATE reviews SET title=$1, slug=$2, content=$3, rating = COALESCE($4, rating), updated_at=NOW() WHERE review_id=$5 RETURNING *`,
      [title, slug, content, rating !== undefined ? rating : null, id],
    );
    const updatedReview = result.rows[0];
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No reviews" });
    }
    return res
      .status(200)
      .json({ message: "Review updated successfully", updatedReview });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Intenal Server Error" });
  }
});
router.post("/reviews/:id/publish", authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE reviews SET status= 'PUBLISHED', published_at= NOW(), updated_at= NOW() WHERE review_id=$1 RETURNING *`,
      [id],
    );
    const publishedReview = result.rows[0];

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No review found" });
    }

    return res
      .status(200)
      .json({ message: "Review published successfully", publishedReview });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Intenal Server Error" });
  }
});
router.get("/reviews/manage", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM reviews`);
    const reviews = result.rows;

    return res
      .status(200)
      .json({ message: "Reviews that you manage", reviews });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Intenal Server Error" });
  }
});

router.get("/reviews/manage/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT r.*, b.title AS book_title, b.author AS book_author,b.cover_url AS book_cover_url
            FROM reviews r
            JOIN books b on r.book_id = b.book_id
            WHERE r.review_id=$1`,
      [id],
    );
    const review = result.rows[0];

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No review with that id exists" });
    }

    return res.status(200).json({ message: "Review:", review });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Intenal Server Error" });
  }
});

router.get("/reviews/:slug", async (req, res) => {
  const { slug } = req.params;

  try {
    const result = await pool.query(
      `SELECT r.*, b.title AS book_title, b.author AS book_author,b.cover_url AS book_cover_url
             FROM reviews r
             JOIN books b on r.book_id = b.book_id
              WHERE r.slug =$1 AND r.status='PUBLISHED'`,
      [slug],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No review found with the slug" });
    }
    const review = result.rows[0];

    return res
      .status(200)
      .json({ message: "review fetched successfully", review });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Intenal Server Error" });
  }
});
router.get("/reviews", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, b.title AS book_title, b.author AS book_author,b.cover_url AS book_cover_url
             FROM reviews r
             JOIN books b on r.book_id= b.book_id WHERE r.status= 'PUBLISHED'
             ORDER BY r.published_at DESC `,
    );
    const reviews = result.rows;

    return res
      .status(200)
      .json({ message: "Reviews fetched successfully", reviews });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Intenal Server Error" });
  }
});

router.delete("/reviews/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM reviews WHERE review_id = $1 RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Review not found" });
    }

    return res.status(200).json({ message: "Review deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
