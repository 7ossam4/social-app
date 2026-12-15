import * as deviceRepo from "../../repositories/device.repo.js";
import type { Platform } from "../../DB/models/device.model.js";
import { requireAuth } from "../../utils/auth.js";
import { badInput } from "../../utils/errors.js";
import { assertText } from "../../utils/validate.js";
import type { Context } from "../context.js";
import type { ResolverModule } from "./types.js";

const PLATFORMS: Platform[] = ["web", "android", "ios"];

const resolvers: ResolverModule = {
  Mutation: {
    registerDeviceToken: async (
      _: unknown,
      { token, platform = "web" }: { token: string; platform?: Platform },
      ctx: Context
    ) => {
      const userId = requireAuth(ctx);
      if (!PLATFORMS.includes(platform)) throw badInput("platform must be web, android or ios");
      await deviceRepo.upsert(userId, assertText(token, "token", { min: 20, max: 4096 }), platform);
      return { success: true, message: "Device registered" };
    },

    removeDeviceToken: async (_: unknown, { token }: { token: string }, ctx: Context) => {
      const userId = requireAuth(ctx);
      await deviceRepo.remove(userId, assertText(token, "token", { min: 20, max: 4096 }));
      return { success: true, message: "Device removed" };
    },
  },
};

export default resolvers;
