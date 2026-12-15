import * as postRepo from "../repositories/post.repo.js";
import * as commentRepo from "../repositories/comment.repo.js";
import * as notificationRepo from "../repositories/notification.repo.js";
import * as notificationService from "./notification.service.js";
import type { CommentDoc } from "../DB/models/comment.model.js";
import { badInput, forbidden, notFound } from "../utils/errors.js";

export const createComment = async (input: {
  userId: string;
  postId: string;
  content: string;
  parentId: string | null;
}): Promise<CommentDoc> => {
  const { userId, postId, content, parentId } = input;

  const post = await postRepo.findById(postId);
  if (!post) throw notFound("Post not found");

  let parent: CommentDoc | null = null;
  if (parentId) {
    parent = await commentRepo.findById(parentId);
    if (!parent) throw notFound("Parent comment not found");
    if (String(parent.postId) !== String(postId)) throw badInput("Parent comment belongs to another post");
    if (parent.parentId) throw badInput("You can only reply to a main comment");
  }

  const comment = await commentRepo.create({ postId, authorId: userId, content, parentId });

  await notificationService.notify({
    senderId: userId,
    recipientId: parent ? parent.authorId : post.authorId,
    type: parent ? "REPLY" : "COMMENT",
    postId,
    commentId: comment.id,
  });
  return comment;
};

export const updateComment = async (input: { userId: string; id: string; content: string }) => {
  const comment = await commentRepo.findById(input.id);
  if (!comment) throw notFound("Comment not found");
  if (String(comment.authorId) !== String(input.userId)) throw forbidden("You are not the owner");
  return commentRepo.updateContent(input.id, input.content);
};

export const deleteComment = async ({ userId, id }: { userId: string; id: string }): Promise<void> => {
  const comment = await commentRepo.findById(id);
  if (!comment) throw notFound("Comment not found");

  const post = await postRepo.findById(String(comment.postId));
  const isCommentOwner = String(comment.authorId) === String(userId);
  const isPostOwner = !!post && String(post.authorId) === String(userId);
  if (!isCommentOwner && !isPostOwner) throw forbidden("Only the comment owner or the post owner can delete it");

  const deletedIds = await commentRepo.deleteWithReplies(comment);
  await notificationRepo.deleteByComments(deletedIds);
};
