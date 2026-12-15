import * as postRepo from "../../repositories/post.repo.js";
import * as commentRepo from "../../repositories/comment.repo.js";
import * as notificationRepo from "../../repositories/notification.repo.js";
import type { PostDoc } from "../../DB/models/post.model.js";
import { requireAuth } from "../../utils/auth.js";
import { forbidden, notFound } from "../../utils/errors.js";
import { assertId, assertText, paging, type PagingArgs } from "../../utils/validate.js";
import type { Context } from "../context.js";
import { dates } from "./shared.js";
import type { ResolverModule } from "./types.js";

const resolvers: ResolverModule = {
  Query: {
    feed: (_: unknown, args: PagingArgs, ctx: Context) => {
      requireAuth(ctx);
      return postRepo.feed(paging(args));
    },
    post: (_: unknown, { id }: { id: string }, ctx: Context) => {
      requireAuth(ctx);
      return postRepo.findById(assertId(id));
    },
  },

  Mutation: {
    createPost: (_: unknown, { input }: { input: { content: string } }, ctx: Context) => {
      const userId = requireAuth(ctx);
      return postRepo.create({ authorId: userId, content: assertText(input.content, "content", { max: 5000 }) });
    },

    deletePost: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      const userId = requireAuth(ctx);
      const post = await postRepo.findById(assertId(id));
      if (!post) throw notFound("Post not found");
      if (String(post.authorId) !== userId) throw forbidden("You are not the owner");

      await postRepo.deleteById(id);
      await commentRepo.deleteByPost(id);
      await notificationRepo.deleteByPost(id);
      return { success: true, message: "Post deleted" };
    },
  },

  Post: {
    ...dates,
    author: (post: PostDoc, _: unknown, ctx: Context) => ctx.loaders.user.load(post.authorId.toString()),
    comments: (post: PostDoc, args: PagingArgs) => commentRepo.findMainByPost(post.id, paging(args)),
    commentsCount: (post: PostDoc) => commentRepo.countByPost(post.id),
  },
};

export default resolvers;
