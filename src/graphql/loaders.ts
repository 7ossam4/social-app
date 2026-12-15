import DataLoader from "dataloader";
import type { Document } from "mongoose";
import * as userRepo from "../repositories/user.repo.js";
import * as postRepo from "../repositories/post.repo.js";
import * as commentRepo from "../repositories/comment.repo.js";
import type { CommentDoc } from "../DB/models/comment.model.js";

const byId = <T extends Document>(findByIds: (ids: string[]) => PromiseLike<T[]>) =>
  new DataLoader<string, T | null>(
    async (ids) => {
      const docs = await findByIds([...ids]);
      const map = new Map(docs.map((d) => [String(d.id), d]));
      return ids.map((id) => map.get(String(id)) ?? null);
    },
    { cacheKeyFn: String }
  );

export const createLoaders = () => ({
  user: byId(userRepo.findByIds),
  post: byId(postRepo.findByIds),
  comment: byId(commentRepo.findByIds),
  replies: new DataLoader<string, CommentDoc[]>(
    async (parentIds) => {
      const replies = await commentRepo.findRepliesByParents([...parentIds]);
      const groups = new Map<string, CommentDoc[]>();
      for (const r of replies) {
        const key = String(r.parentId);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(r);
      }
      return parentIds.map((id) => groups.get(String(id)) ?? []);
    },
    { cacheKeyFn: String }
  ),
});

export type Loaders = ReturnType<typeof createLoaders>;
