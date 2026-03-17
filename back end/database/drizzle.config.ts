import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";
import path from "path";

// Carrega o .env da raiz do back end
dotenv.config({ path: path.resolve(__dirname, "../.env") });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não definido. Configure o arquivo .env");
}

export default defineConfig({
  schema: "./database/schema/index.ts",
  out: "./database/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
