import * as userRepo from "../../repositories/user.repo.js";
import * as postRepo from "../../repositories/post.repo.js";
import type { UserDoc } from "../../DB/models/user.model.js";
import { requireAuth } from "../../utils/auth.js";
import { badInput } from "../../utils/errors.js";
import { assertId, assertText, paging, type PagingArgs } from "../../utils/validate.js";
import type { Context } from "../context.js";
import { dates } from "./shared.js";
import type { ResolverModule } from "./types.js";

const resolvers: ResolverModule = {
  Query: {
    me: (_: unknown, __: unknown, ctx: Context) => {
      requireAuth(ctx);
      return ctx.user;
    },
    user: (_: unknown, { id }: { id: string }, ctx: Context) => {
      requireAuth(ctx);
      return ctx.loaders.user.load(assertId(id));
    },
  },

  Mutation: {
    updateProfile: (_: unknown, { input }: { input: { name?: string; bio?: string } }, ctx: Context) => {
      const userId = requireAuth(ctx);
      const data: { name?: string; bio?: string } = {};
      if (input.name != null) data.name = assertText(input.name, "name", { min: 2, max: 50 });
      if (input.bio != null) data.bio = assertText(input.bio, "bio", { min: 0, max: 300 });
      if (!Object.keys(data).length) throw badInput("Nothing to update");
      return userRepo.updateById(userId, data);
    },
  },

  User: {
    createdAt: dates.createdAt,
    email: (user: UserDoc, _: unknown, ctx: Context) => (ctx.userId === user.id ? user.email : null),
    posts: (user: UserDoc, args: PagingArgs) => postRepo.findByAuthor(user.id, paging(args)),
  },
};

export default resolvers;
