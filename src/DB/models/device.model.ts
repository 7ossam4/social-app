import { Schema, model, type HydratedDocument, type Types } from "mongoose";

export type Platform = "web" | "android" | "ios";

export interface IDevice {
  userId: Types.ObjectId;
  token: string;
  platform: Platform;
}
export type DeviceDoc = HydratedDocument<IDevice>;

const deviceSchema = new Schema<IDevice>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    token: { type: String, required: true, unique: true },
    platform: { type: String, enum: ["web", "android", "ios"], default: "web" },
  },
  { timestamps: true }
);

export default model<IDevice>("Device", deviceSchema);
