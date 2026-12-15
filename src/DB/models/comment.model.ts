import { Schema, model, type HydratedDocument, type Types } from "mongoose";

export interface IComment {
  postId: Types.ObjectId;
  authorId: Types.ObjectId;
  content: string;
  parentId: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}
export type CommentDoc = HydratedDocument<IComment>;

const commentSchema = new Schema<IComment>(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Comment", default: null },
  },
  { timestamps: true }
);
commentSchema.index({ postId: 1, parentId: 1, createdAt: 1 });

export default model<IComment>("Comment", commentSchema);
