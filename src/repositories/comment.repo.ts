import type { Types } from "mongoose";
import Comment, { type CommentDoc } from "../DB/models/comment.model.js";

interface Page {
  skip: number;
  limit: number;
}

export const create = (data: { postId: string; authorId: string; content: string; parentId: string | null }) =>
  Comment.create(data);
export const findById = (id: string) => Comment.findById(id);
export const findByIds = (ids: string[]) => Comment.find({ _id: { $in: ids } });

export const findMainByPost = (postId: string, { skip, limit }: Page) =>
  Comment.find({ postId, parentId: null }).sort({ createdAt: 1 }).skip(skip).limit(limit);

export const findRepliesByParents = (parentIds: string[]) =>
  Comment.find({ parentId: { $in: parentIds } }).sort({ createdAt: 1 });

export const countByPost = (postId: string) => Comment.countDocuments({ postId });

export const updateContent = (id: string, content: string) =>
  Comment.findByIdAndUpdate(id, { content }, { new: true, runValidators: true });

export const deleteWithReplies = async (comment: CommentDoc): Promise<Types.ObjectId[]> => {
  const replies = await Comment.find({ parentId: comment._id }).select("_id");
  const ids = [comment._id, ...replies.map((r) => r._id)];
  await Comment.deleteMany({ _id: { $in: ids } });
  return ids;
};

export const deleteByPost = (postId: string) => Comment.deleteMany({ postId });
