import { defineConfig } from "drizzle-kit";
import fs from "node:fs";
import process from "node:process";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    host: process.env.DB_HOST!,
    port: Number(process.env.DB_PORT!),
    user: process.env.DB_USERNAME!,
    password: process.env.DB_PASSWORD!,
    database: process.env.DB_DATABASE!,
    ssl: {
      ca: fs.readFileSync("./isrgrootx1.pem", "utf-8"),
      rejectUnauthorized: true,
    },
  },
});
