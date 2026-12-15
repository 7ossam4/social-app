import Message, { type MessageDoc } from "../DB/models/message.model.js";

export const create = (data: { senderId: string; receiverId: string; content: string }) => Message.create(data);

export const history = async (
  a: string,
  b: string,
  { skip, limit }: { skip: number; limit: number }
): Promise<MessageDoc[]> => {
  const docs = await Message.find({
    $or: [
      { senderId: a, receiverId: b },
      { senderId: b, receiverId: a },
    ],
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  return docs.reverse();
};
