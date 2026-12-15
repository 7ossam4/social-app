import type { Types } from "mongoose";
import Notification, { type NotificationType } from "../DB/models/notification.model.js";

interface Page {
  skip: number;
  limit: number;
}

export interface CreateNotificationData {
  senderId: string | Types.ObjectId;
  recipientId: string | Types.ObjectId;
  type: NotificationType;
  postId: string | Types.ObjectId;
  commentId: string | Types.ObjectId;
}

export const create = (data: CreateNotificationData) => Notification.create(data);
export const findById = (id: string) => Notification.findById(id);
export const findByRecipient = (recipientId: string, { skip, limit }: Page) =>
  Notification.find({ recipientId }).sort({ createdAt: -1 }).skip(skip).limit(limit);
export const countUnseen = (recipientId: string | Types.ObjectId) =>
  Notification.countDocuments({ recipientId, isSeen: false });
export const markSeen = (id: string) => Notification.findByIdAndUpdate(id, { isSeen: true }, { new: true });
export const markAllSeen = async (recipientId: string): Promise<number> => {
  const res = await Notification.updateMany({ recipientId, isSeen: false }, { isSeen: true });
  return res.modifiedCount;
};
export const deleteById = (id: string) => Notification.findByIdAndDelete(id);
export const deleteByComments = (commentIds: Types.ObjectId[]) =>
  Notification.deleteMany({ commentId: { $in: commentIds } });
export const deleteByPost = (postId: string) => Notification.deleteMany({ postId });
