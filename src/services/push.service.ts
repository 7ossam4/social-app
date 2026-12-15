import admin from "firebase-admin";
import * as deviceRepo from "../repositories/device.repo.js";

let messaging: admin.messaging.Messaging | null = null;
let initialised = false;

const init = (): admin.messaging.Messaging | null => {
  if (initialised) return messaging;
  initialised = true;
  try {
    let credential: admin.credential.Credential;
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (raw) {
      const json = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
      credential = admin.credential.cert(JSON.parse(json));
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      credential = admin.credential.applicationDefault();
    } else {
      console.log("FCM disabled: set FIREBASE_SERVICE_ACCOUNT or GOOGLE_APPLICATION_CREDENTIALS");
      return null;
    }
    admin.initializeApp({ credential });
    messaging = admin.messaging();
    console.log("FCM enabled");
  } catch (error) {
    console.log("FCM init failed:", (error as Error).message);
  }
  return messaging;
};

const DEAD_TOKEN_CODES = new Set([
  "messaging/registration-token-not-registered",
  "messaging/invalid-registration-token",
]);

export interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}
export const sendToUser = async (userId: string, { title, body, data = {} }: PushPayload): Promise<void> => {
  try {
    const fcm = init();
    if (!fcm) return;

    const tokens = (await deviceRepo.findByUser(userId)).map((d) => d.token);
    if (!tokens.length) return;

    const response = await fcm.sendEachForMulticast({
      tokens,
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])), // FCM data = strings only
    });

    const dead: string[] = [];
    response.responses.forEach((r, i) => {
      if (!r.success && r.error && DEAD_TOKEN_CODES.has(r.error.code)) dead.push(tokens[i]);
    });
    if (dead.length) await deviceRepo.removeTokens(dead);
  } catch (error) {
    console.log("FCM send failed:", (error as Error).message);
  }
};
