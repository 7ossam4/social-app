import type { Server } from "socket.io";

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export type SendResult = { ok: true; message: ChatMessage } | { ok: false; error: string };

export interface NotificationEvent {
  id: string;
  type: "COMMENT" | "REPLY";
  senderId: string;
  postId: string;
  commentId: string;
  unseenCount: number;
  createdAt: string;
}

export interface ClientToServerEvents {
  send_message: (payload: { receiverId?: unknown; content?: unknown }, ack?: (res: SendResult) => void) => void;
  typing: (payload: { receiverId?: unknown; isTyping?: boolean }) => void;
}

export interface ServerToClientEvents {
  new_message: (message: ChatMessage) => void;
  user_typing: (data: { userId: string; isTyping: boolean }) => void;
  user_online: (data: { userId: string }) => void;
  user_offline: (data: { userId: string; lastSeen: string }) => void;
  online_users: (userIds: string[]) => void;
  new_notification: (notification: NotificationEvent) => void;
}

export interface SocketData {
  userId: string;
  name: string;
}

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
