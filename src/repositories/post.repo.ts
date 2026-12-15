import Post from "../DB/models/post.model.js";

interface Page {
  skip: number;
  limit: number;
}

export const create = (data: { authorId: string; content: string }) => Post.create(data);
export const findById = (id: string) => Post.findById(id);
export const findByIds = (ids: string[]) => Post.find({ _id: { $in: ids } });
export const feed = ({ skip, limit }: Page) => Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit);
export const findByAuthor = (authorId: string, { skip, limit }: Page) =>
  Post.find({ authorId }).sort({ createdAt: -1 }).skip(skip).limit(limit);
export const deleteById = (id: string) => Post.findByIdAndDelete(id);
