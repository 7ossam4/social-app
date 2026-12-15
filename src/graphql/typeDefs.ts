const typeDefs = `#graphql
  """
  Error codes returned in errors[].extensions.code
    UNAUTHENTICATED  → missing / invalid / expired JWT   (send header: Authorization: Bearer <token>)
    FORBIDDEN        → logged in but not the owner
    NOT_FOUND        → resource does not exist
    BAD_USER_INPUT   → invalid id / empty text / duplicate email ...
  Everything except signup & login requires authentication.
  """

  type User {
    id: ID!
    name: String!
    "Visible only to the user himself"
    email: String
    bio: String!
    posts(page: Int = 1, limit: Int = 10): [Post!]!
    createdAt: String!
  }

  type Post {
    id: ID!
    content: String!
    author: User!
    "Main comments only (parent_id IS NULL); replies are nested inside each comment"
    comments(page: Int = 1, limit: Int = 10): [Comment!]!
    commentsCount: Int!
    createdAt: String!
    updatedAt: String!
  }

  type Comment {
    id: ID!
    postId: ID!
    content: String!
    author: User!
    parentId: ID
    replies: [Comment!]!
    createdAt: String!
    updatedAt: String!
  }

  enum NotificationType { COMMENT REPLY }

  type Notification {
    id: ID!
    type: NotificationType!
    sender: User!
    post: Post
    comment: Comment
    isSeen: Boolean!
    createdAt: String!
  }

  type NotificationsPayload {
    items: [Notification!]!
    unseenCount: Int!
  }

  type Message {
    id: ID!
    sender: User!
    receiver: User!
    content: String!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type ActionResult {
    success: Boolean!
    message: String!
  }

  input SignupInput {
    name: String!
    email: String!
    password: String!
  }
  input LoginInput {
    email: String!
    password: String!
  }
  input UpdateProfileInput {
    name: String
    bio: String
  }
  input CreatePostInput {
    content: String!
  }
  input CreateCommentInput {
    postId: ID!
    content: String!
    parentId: ID
  }

  type Query {
    me: User!
    user(id: ID!): User
    post(id: ID!): Post
    feed(page: Int = 1, limit: Int = 10): [Post!]!
    comments(postId: ID!, page: Int = 1, limit: Int = 10): [Comment!]!
    notifications(page: Int = 1, limit: Int = 20): NotificationsPayload!
    "Chat history with another user (oldest → newest inside the page). Messages are sent through Socket.io."
    messages(userId: ID!, page: Int = 1, limit: Int = 30): [Message!]!
  }

  type Mutation {
    signup(input: SignupInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    updateProfile(input: UpdateProfileInput!): User!

    createPost(input: CreatePostInput!): Post!
    deletePost(id: ID!): ActionResult!

    createComment(input: CreateCommentInput!): Comment!
    updateComment(id: ID!, content: String!): Comment!
    deleteComment(id: ID!): ActionResult!

    markNotificationSeen(id: ID!): Notification!
    markAllNotificationsSeen: ActionResult!
    deleteNotification(id: ID!): ActionResult!

    "Register this device's FCM token after login (platform: web | android | ios)"
    registerDeviceToken(token: String!, platform: String): ActionResult!
    "Call on logout so the device stops receiving push notifications"
    removeDeviceToken(token: String!): ActionResult!
  }
`;

export default typeDefs;
