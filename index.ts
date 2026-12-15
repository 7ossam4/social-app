import http from "http";
import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";

import connectDB from "./src/DB/connection.js";
import typeDefs from "./src/graphql/typeDefs.js";
import resolvers from "./src/graphql/resolvers/index.js";
import { buildContext, type Context } from "./src/graphql/context.js";
import { initSocket } from "./src/socket/socket.js";

const PORT = Number(process.env.PORT) || 3000;

const app = express();
const httpServer = http.createServer(app);

await connectDB();

const apollo = new ApolloServer<Context>({ typeDefs, resolvers });
await apollo.start();

app.use("/graphql", cors(), express.json(), expressMiddleware(apollo, { context: buildContext }));

initSocket(httpServer); 

httpServer.listen(PORT, () => {
  console.log(`GraphQL  → http://localhost:${PORT}/graphql`);
  console.log(`Socket.io → ws://localhost:${PORT}`);
});
