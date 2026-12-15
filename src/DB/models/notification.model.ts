import { Schema, model, type HydratedDocument, type Types } from "mongoose";

export type NotificationType = "COMMENT" | "REPLY";

export interface INotification {
  recipientId: Types.ObjectId;
  senderId: Types.ObjectId;
  type: NotificationType;
  postId: Types.ObjectId;
  commentId: Types.ObjectId;
  isSeen: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type NotificationDoc = HydratedDocument<INotification>;

const notificationSchema = new Schema<INotification>(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["COMMENT", "REPLY"], required: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    commentId: { type: Schema.Types.ObjectId, ref: "Comment", required: true },
    isSeen: { type: Boolean, default: false },
  },
  { timestamps: true }
);
notificationSchema.index({ recipientId: 1, isSeen: 1, createdAt: -1 });

export default model<INotification>("Notification", notificationSchema);
