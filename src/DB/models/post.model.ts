import { Schema, model, type HydratedDocument, type Types } from "mongoose";

export interface IPost {
  authorId: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}
export type PostDoc = HydratedDocument<IPost>;

const postSchema = new Schema<IPost>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default model<IPost>("Post", postSchema);
