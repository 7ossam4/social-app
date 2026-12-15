# Social App – GraphQL + Socket.io (TypeScript)

## Run
```bash
npm install
cp .env.example .env   # or export the variables
npm run dev            # tsx watch index.ts  (needs MongoDB running)

npm run typecheck      # tsc --noEmit
npm run build          # compile to dist/
npm start              # node dist/index.js
```
GraphQL: `POST /graphql` (header `Authorization: Bearer <token>`) · Socket.io: same port.

## GraphQL examples
```graphql
mutation { signup(input:{name:"Ali",email:"ali@mail.com",password:"123456"}) { token user { id name } } }
mutation { createPost(input:{content:"Hello"}) { id } }
mutation { createComment(input:{postId:"<postId>", content:"Nice!"}) { id } }
mutation { createComment(input:{postId:"<postId>", content:"Thanks", parentId:"<commentId>"}) { id } }

query { post(id:"<postId>") { content commentsCount
  comments { id content author { name } replies { id content author { name } } } } }

query { notifications { unseenCount items { id type isSeen sender { name } comment { content } } } }
mutation { markNotificationSeen(id:"<id>") { isSeen } }
mutation { markAllNotificationsSeen { message } }
mutation { deleteNotification(id:"<id>") { message } }
query { messages(userId:"<otherUserId>") { sender { name } content createdAt } }
```

## Socket.io client
```js
import { io } from "socket.io-client";
const socket = io("http://localhost:3000", { auth: { token } });

socket.emit("send_message", { receiverId, content: "Hi" }, (res) => console.log(res));
socket.on("new_message", (msg) => ...);
socket.emit("typing", { receiverId, isTyping: true });
socket.on("user_typing", ({ userId, isTyping }) => ...);
socket.on("user_online" | "user_offline" | "online_users" | "new_notification", ...);
```

| Event (client → server) | Event (server → client) | Sent to |
|---|---|---|
| `send_message` {receiverId, content} | `new_message` | `user:<receiverId>` only |
| `typing` {receiverId, isTyping} | `user_typing` | `user:<receiverId>` only |
| (connect / disconnect) | `user_online` / `user_offline` | everyone (presence) |
| – (comment / reply created) | `new_notification` | `user:<recipientId>` only |

## Push notifications (Firebase Cloud Messaging)
Socket.io covers users who are online. When the receiver has **no open socket**, the server sends an FCM push instead:
- a new **comment / reply notification** → "Ali commented on your post"
- a new **direct message** → title = sender name, body = message preview

Setup:
1. Firebase Console → Project settings → Service accounts → *Generate new private key*.
2. Put the JSON in `FIREBASE_SERVICE_ACCOUNT` (raw JSON or base64) or point `GOOGLE_APPLICATION_CREDENTIALS` to the file.
3. In the client, get the FCM token and register it after login:
```graphql
mutation { registerDeviceToken(token: "<fcm-token>", platform: "web") { message } }
mutation { removeDeviceToken(token: "<fcm-token>") { message } }   # on logout
```
Web client sketch (Firebase JS SDK):
```js
import { getMessaging, getToken, onMessage } from "firebase/messaging";
const token = await getToken(getMessaging(app), { vapidKey: "<VAPID_KEY>" });
// send `token` with registerDeviceToken, and add firebase-messaging-sw.js to show background pushes
onMessage(getMessaging(app), (payload) => console.log(payload)); // foreground
```
Invalid / expired tokens returned by FCM are deleted automatically. Push failures never break a mutation or socket event.
