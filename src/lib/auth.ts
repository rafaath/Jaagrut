import { betterAuth } from "better-auth";
import Database from "better-sqlite3";
import path from "path";

// Create a persistent SQLite database for Better Auth
const dbPath = path.join(process.cwd(), "better-auth.db");

// This function creates the auth instance
export const createAuth = (ctx?: any) => {
  return betterAuth({
    database: new Database(dbPath),
    emailAndPassword: {
      enabled: false, // We're only using Google OAuth
    },
    socialProviders: {
      google: {
        clientId: process.env.AUTH_GOOGLE_ID!,
        clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      },
    },
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:7777",
    trustedOrigins: [
      "http://localhost:7777",
      "http://127.0.0.1:3210",
    ].filter(Boolean),
  });
};