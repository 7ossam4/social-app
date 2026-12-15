import * as messageRepo from "../../repositories/message.repo.js";
import type { MessageDoc } from "../../DB/models/message.model.js";
import { requireAuth } from "../../utils/auth.js";
import { assertId, paging, type PagingArgs } from "../../utils/validate.js";
import type { Context } from "../context.js";
import { dates } from "./shared.js";
import type { ResolverModule } from "./types.js";

const resolvers: ResolverModule = {
  Query: {
    messages: (_: unknown, { userId, ...args }: { userId: string } & PagingArgs, ctx: Context) => {
      const me = requireAuth(ctx);
      return messageRepo.history(me, assertId(userId, "userId"), paging(args));
    },
  },

  Message: {
    createdAt: dates.createdAt,
    sender: (m: MessageDoc, _: unknown, ctx: Context) => ctx.loaders.user.load(m.senderId.toString()),
    receiver: (m: MessageDoc, _: unknown, ctx: Context) => ctx.loaders.user.load(m.receiverId.toString()),
  },
};

export default resolvers;
