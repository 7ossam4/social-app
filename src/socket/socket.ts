import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import * as userRepo from "../repositories/user.repo.js";
import * as messageRepo from "../repositories/message.repo.js";
import * as pushService from "../services/push.service.js";
import { extractToken, verifyToken } from "../utils/auth.js";
import { isValidId } from "../utils/validate.js";
import { setIO } from "./io.js";
import * as presence from "./presence.js";
import type {
  AppServer,
  ChatMessage,
  ClientToServerEvents,
  ServerToClientEvents,
  SocketData,
} from "./types.js";

const room = (userId: string): string => `user:${userId}`;

export const initSocket = (httpServer: HttpServer): AppServer => {
  const io: AppServer = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(
    httpServer,
    { cors: { origin: "*" } }
  );
  setIO(io);

  io.use(async (socket, next) => {
    try {
      const token = extractToken(socket.handshake.auth?.token || "");
      if (!token) return next(new Error("Authentication error: token missing"));

      const { id } = verifyToken(token);
      const user = await userRepo.findById(id);
      if (!user) return next(new Error("Authentication error: user not found"));

      socket.data.userId = user.id;
      socket.data.name = user.name;
      next();
    } catch {
      next(new Error("Authentication error: invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    socket.join(room(userId));

    if (presence.connect(userId) === 1) socket.broadcast.emit("user_online", { userId });
    socket.emit("online_users", presence.onlineUsers());

    socket.on("send_message", async (payload, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};
      try {
        const { receiverId, content } = payload ?? {};
        const text = typeof content === "string" ? content.trim() : "";

        if (!isValidId(receiverId)) return reply({ ok: false, error: "Invalid receiverId" });
        if (receiverId === userId) return reply({ ok: false, error: "You cannot message yourself" });
        if (!text || text.length > 2000) return reply({ ok: false, error: "Invalid message content" });
        if (!(await userRepo.findById(receiverId))) return reply({ ok: false, error: "Receiver not found" });

        const saved = await messageRepo.create({ senderId: userId, receiverId, content: text });
        const message: ChatMessage = {
          id: saved.id,
          senderId: userId,
          receiverId,
          content: saved.content,
          createdAt: saved.createdAt.toISOString(),
        };

        io.to(room(receiverId)).emit("new_message", message); 

        if (!presence.isOnline(receiverId)) {
          void pushService.sendToUser(receiverId, {
            title: socket.data.name,
            body: text.length > 100 ? `${text.slice(0, 100)}…` : text,
            data: { kind: "message", senderId: userId, messageId: saved.id },
          });
        }

        reply({ ok: true, message });
      } catch {
        reply({ ok: false, error: "Failed to send message" });
      }
    });

    socket.on("typing", ({ receiverId, isTyping = true } = {}) => {
      if (!isValidId(receiverId)) return;
      io.to(room(receiverId)).emit("user_typing", { userId, isTyping: Boolean(isTyping) });
    });

    socket.on("disconnect", () => {
      if (presence.disconnect(userId) === 0) {
        io.emit("user_offline", { userId, lastSeen: new Date().toISOString() });
      }
    });
  });

  return io;
};
