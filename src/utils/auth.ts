import jwt from "jsonwebtoken";
import { unauthenticated } from "./errors.js";
import type { Context } from "../graphql/context.js";

const SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export interface TokenPayload {
  id: string;
}

export const signToken = (userId: string): string => jwt.sign({ id: String(userId) }, SECRET, { expiresIn: "7d" });

export const extractToken = (raw = ""): string => (raw.startsWith("Bearer ") ? raw.slice(7) : raw).trim();

export const verifyToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, SECRET) as unknown as TokenPayload;
  } catch {
    throw unauthenticated("Invalid or expired token");
  }
};

export const requireAuth = (ctx: Context): string => {
  if (!ctx.userId) throw unauthenticated("You must be logged in");
  return ctx.userId;
};
