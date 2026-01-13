import sql from "mssql";

const config: sql.config = {
  server: "localhost",
  port: 1433,
  database: process.env.DB_DATABASE || "LibraryDB",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 2,
    idleTimeoutMillis: 300000,
  },
  connectionTimeout: 30000,
  requestTimeout: 30000,
};

let pool: sql.ConnectionPool | null = null;
let poolConnect: Promise<sql.ConnectionPool> | null = null;

export async function getPool(): Promise<sql.ConnectionPool> {
  try {
    // If we're already connecting, wait for that connection
    if (poolConnect) {
      return await poolConnect;
    }

    // If pool exists and is connected, return it
    if (pool && pool.connected) {
      return pool;
    }

    // Create new connection
    poolConnect = (async () => {
      // Close existing pool if any
      if (pool) {
        try {
          await pool.close();
        } catch (e) {
          // Ignore close errors
        }
        pool = null;
      }

      // Create and connect new pool
      const newPool = new sql.ConnectionPool(config);
      await newPool.connect();

      newPool.on("error", (err) => {
        console.error("Database pool error:", err);
        pool = null;
        poolConnect = null;
      });

      pool = newPool;
      console.log("Database pool connected successfully");
      return newPool;
    })();

    const result = await poolConnect;
    poolConnect = null;
    return result;
  } catch (error) {
    console.error("Failed to connect to database:", error);
    pool = null;
    poolConnect = null;
    throw error;
  }
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.close();
    pool = null;
    console.log("Database pool closed");
  }
}

// Export sql for transactions
export { sql };
