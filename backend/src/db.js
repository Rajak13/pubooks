import pg from "pg";
import "dotenv/config";

const { Pool } = pg; //Establishing a Pool

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.on("error", (err) => {
    console.log("Unexpected error occured with Postgres client", err);
    process.exit(1);
});

export const query = (text, params) => pool.query(text, params);
export default pool;