import User, { type IUser } from "../DB/models/user.model.js";

export const findById = (id: string) => User.findById(id);
export const findByIds = (ids: string[]) => User.find({ _id: { $in: ids } });
export const findByEmail = (email: string) => User.findOne({ email: email.toLowerCase() });
export const create = (data: Pick<IUser, "name" | "email" | "password">) => User.create(data);
export const updateById = (id: string, data: Partial<Pick<IUser, "name" | "bio">>) =>
  User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
