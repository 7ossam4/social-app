import auth from "./auth.resolvers.js";
import user from "./user.resolvers.js";
import post from "./post.resolvers.js";
import comment from "./comment.resolvers.js";
import notification from "./notification.resolvers.js";
import message from "./message.resolvers.js";
import device from "./device.resolvers.js";
import type { ResolverModule } from "./types.js";

const resolvers: ResolverModule = {};
for (const mod of [auth, user, post, comment, notification, message, device]) {
  for (const [type, fields] of Object.entries(mod)) {
    resolvers[type] = { ...(resolvers[type] ?? {}), ...fields };
  }
}

export default resolvers;
