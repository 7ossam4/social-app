import * as notificationService from "../../services/notification.service.js";
import type { NotificationDoc } from "../../DB/models/notification.model.js";
import { requireAuth } from "../../utils/auth.js";
import { paging, type PagingArgs } from "../../utils/validate.js";
import type { Context } from "../context.js";
import { dates } from "./shared.js";
import type { ResolverModule } from "./types.js";

const resolvers: ResolverModule = {
  Query: {
    notifications: (_: unknown, args: PagingArgs, ctx: Context) =>
      notificationService.list(requireAuth(ctx), paging(args)),
  },

  Mutation: {
    markNotificationSeen: (_: unknown, { id }: { id: string }, ctx: Context) =>
      notificationService.markSeen(requireAuth(ctx), id),

    markAllNotificationsSeen: async (_: unknown, __: unknown, ctx: Context) => {
      const count = await notificationService.markAllSeen(requireAuth(ctx));
      return { success: true, message: `${count} notification(s) marked as seen` };
    },

    deleteNotification: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      await notificationService.remove(requireAuth(ctx), id);
      return { success: true, message: "Notification deleted" };
    },
  },

  Notification: {
    createdAt: dates.createdAt,
    sender: (n: NotificationDoc, _: unknown, ctx: Context) => ctx.loaders.user.load(n.senderId.toString()),
    post: (n: NotificationDoc, _: unknown, ctx: Context) => ctx.loaders.post.load(n.postId.toString()),
    comment: (n: NotificationDoc, _: unknown, ctx: Context) => ctx.loaders.comment.load(n.commentId.toString()),
  },
};

export default resolvers;
