import { Pool } from "pg";

// Singleton pg pool — reused across requests
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
});

export default pool;
