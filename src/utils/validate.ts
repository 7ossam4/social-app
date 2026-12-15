import { badInput } from "./errors.js";

export interface PagingArgs {
  page?: number;
  limit?: number;
}

export const isValidId = (id: unknown): id is string => typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

export const assertId = (id: unknown, field = "id"): string => {
  if (!isValidId(id)) throw badInput(`Invalid ${field}`);
  return id;
};

export const assertText = (
  value: unknown,
  field: string,
  { min = 1, max = 2000 }: { min?: number; max?: number } = {}
): string => {
  if (typeof value !== "string" || value.trim().length < min) {
    throw badInput(`${field} must be at least ${min} character(s)`);
  }
  if (value.trim().length > max) throw badInput(`${field} must be at most ${max} characters`);
  return value.trim();
};

export const assertEmail = (email: unknown): string => {
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) throw badInput("Invalid email");
  return email.trim().toLowerCase();
};

export const paging = ({ page = 1, limit = 10 }: PagingArgs = {}): { skip: number; limit: number } => {
  const l = Math.min(Math.max(Math.floor(Number(limit)) || 10, 1), 50);
  const p = Math.max(Math.floor(Number(page)) || 1, 1);
  return { skip: (p - 1) * l, limit: l };
};
