import type { IncomingHttpHeaders } from "http";
import * as userRepo from "../repositories/user.repo.js";
import type { UserDoc } from "../DB/models/user.model.js";
import { extractToken, verifyToken } from "../utils/auth.js";
import { unauthenticated } from "../utils/errors.js";
import { createLoaders, type Loaders } from "./loaders.js";

export interface Context {
  userId: string | null;
  user: UserDoc | null;
  loaders: Loaders;
}

export const buildContext = async ({ req }: { req: { headers: IncomingHttpHeaders } }): Promise<Context> => {
  const loaders = createLoaders();
  const token = extractToken(req.headers.authorization);
  if (!token) return { userId: null, user: null, loaders };

  const { id } = verifyToken(token); // throws UNAUTHENTICATED if invalid / expired
  const user = await userRepo.findById(id);
  if (!user) throw unauthenticated("User no longer exists");

  return { userId: user.id, user, loaders };
};
