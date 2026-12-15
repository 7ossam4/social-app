const online = new Map<string, number>(); // userId → number of open connections (tabs / devices)

export const connect = (userId: string): number => {
  const count = (online.get(userId) || 0) + 1;
  online.set(userId, count);
  return count;
};

export const disconnect = (userId: string): number => {
  const count = (online.get(userId) || 1) - 1;
  if (count <= 0) {
    online.delete(userId);
    return 0;
  }
  online.set(userId, count);
  return count;
};

export const isOnline = (userId: unknown): boolean => online.has(String(userId));
export const onlineUsers = (): string[] => [...online.keys()];
