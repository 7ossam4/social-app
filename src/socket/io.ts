import type { AppServer } from "./types.js";

let io: AppServer | null = null;
export const setIO = (instance: AppServer): void => {
  io = instance;
};
export const getIO = (): AppServer | null => io;
