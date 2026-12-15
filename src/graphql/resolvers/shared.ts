export const dates = {
  createdAt: (p: { createdAt: Date }): string => new Date(p.createdAt).toISOString(),
  updatedAt: (p: { updatedAt: Date }): string => new Date(p.updatedAt).toISOString(),
};
