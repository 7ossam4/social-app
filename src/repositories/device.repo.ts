import Device, { type Platform } from "../DB/models/device.model.js";

export const upsert = (userId: string, token: string, platform: Platform = "web") =>
  Device.findOneAndUpdate({ token }, { userId, platform }, { upsert: true, new: true, setDefaultsOnInsert: true });

export const findByUser = (userId: string) => Device.find({ userId });
export const remove = (userId: string, token: string) => Device.deleteOne({ userId, token });
export const removeTokens = (tokens: string[]) => Device.deleteMany({ token: { $in: tokens } });
