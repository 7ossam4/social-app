import * as commentRepo from "../../repositories/comment.repo.js";
import * as commentService from "../../services/comment.service.js";
import type { CommentDoc } from "../../DB/models/comment.model.js";
import { requireAuth } from "../../utils/auth.js";
import { assertId, assertText, paging, type PagingArgs } from "../../utils/validate.js";
import type { Context } from "../context.js";
import { dates } from "./shared.js";
import type { ResolverModule } from "./types.js";

interface CreateCommentInput { postId: string; content: string; parentId?: string | null }

const resolvers: ResolverModule = {
  Query: {
    comments: (_: unknown, { postId, ...args }: { postId: string } & PagingArgs, ctx: Context) => {
      requireAuth(ctx);
      return commentRepo.findMainByPost(assertId(postId, "postId"), paging(args));
    },
  },

  Mutation: {
    createComment: (_: unknown, { input }: { input: CreateCommentInput }, ctx: Context) => {
      const userId = requireAuth(ctx);
      return commentService.createComment({
        userId,
        postId: assertId(input.postId, "postId"),
        content: assertText(input.content, "content", { max: 1000 }),
        parentId: input.parentId ? assertId(input.parentId, "parentId") : null,
      });
    },

    updateComment: (_: unknown, { id, content }: { id: string; content: string }, ctx: Context) => {
      const userId = requireAuth(ctx);
      return commentService.updateComment({
        userId,
        id: assertId(id),
        content: assertText(content, "content", { max: 1000 }),
      });
    },

    deleteComment: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      const userId = requireAuth(ctx);
      await commentService.deleteComment({ userId, id: assertId(id) });
      return { success: true, message: "Comment deleted" };
    },
  },

  Comment: {
    ...dates,
    postId: (c: CommentDoc) => String(c.postId),
    parentId: (c: CommentDoc) => (c.parentId ? String(c.parentId) : null),
    author: (c: CommentDoc, _: unknown, ctx: Context) => ctx.loaders.user.load(c.authorId.toString()),
    // replies are only one level deep: a reply has no replies of its own
    replies: (c: CommentDoc, _: unknown, ctx: Context) => (c.parentId ? [] : ctx.loaders.replies.load(c.id)),
  },
};

export default resolvers;
