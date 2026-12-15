import type { Types } from "mongoose";
import * as notificationRepo from "../repositories/notification.repo.js";
import * as userRepo from "../repositories/user.repo.js";
import * as pushService from "./push.service.js";
import type { NotificationDoc, NotificationType } from "../DB/models/notification.model.js";
import { isOnline } from "../socket/presence.js";
import { getIO } from "../socket/io.js";
import { forbidden, notFound } from "../utils/errors.js";
import { assertId } from "../utils/validate.js";

interface NotifyInput {
  senderId: string | Types.ObjectId;
  recipientId: string | Types.ObjectId;
  type: NotificationType;
  postId: string | Types.ObjectId;
  commentId: string | Types.ObjectId;
}

export const notify = async (input: NotifyInput): Promise<NotificationDoc | null> => {
  const { senderId, recipientId, type, postId, commentId } = input;
  if (String(senderId) === String(recipientId)) return null;

  const notification = await notificationRepo.create(input);
  const unseenCount = await notificationRepo.countUnseen(recipientId);

  getIO()?.to(`user:${recipientId}`).emit("new_notification", {
    id: notification.id,
    type,
    senderId: String(senderId),
    postId: String(postId),
    commentId: String(commentId),
    unseenCount,
    createdAt: notification.createdAt.toISOString(),
  });

  if (!isOnline(recipientId)) {
    const sender = await userRepo.findById(String(senderId));
    const isReply = type === "REPLY";
    void pushService.sendToUser(String(recipientId), {
      title: isReply ? "New reply" : "New comment",
      body: `${sender?.name || "Someone"} ${isReply ? "replied to your comment" : "commented on your post"}`,
      data: { kind: "notification", type, notificationId: notification.id, postId, commentId },
    });
  }

  return notification;
};

export const list = async (userId: string, pagination: { skip: number; limit: number }) => ({
  items: await notificationRepo.findByRecipient(userId, pagination),
  unseenCount: await notificationRepo.countUnseen(userId),
});

const getOwned = async (userId: string, id: string): Promise<NotificationDoc> => {
  assertId(id, "notification id");
  const n = await notificationRepo.findById(id);
  if (!n) throw notFound("Notification not found");
  if (String(n.recipientId) !== String(userId)) throw forbidden("You are not the owner");
  return n;
};

export const markSeen = async (userId: string, id: string) => {
  await getOwned(userId, id);
  return notificationRepo.markSeen(id);
};

export const markAllSeen = (userId: string): Promise<number> => notificationRepo.markAllSeen(userId);

export const remove = async (userId: string, id: string): Promise<void> => {
  await getOwned(userId, id);
  await notificationRepo.deleteById(id);
};
