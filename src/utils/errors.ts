import { GraphQLError } from "graphql";

const make = (code: string) => (message: string) => new GraphQLError(message, { extensions: { code } });

export const unauthenticated = make("UNAUTHENTICATED"); // missing / invalid token
export const forbidden = make("FORBIDDEN");             // logged in but not allowed
export const notFound = make("NOT_FOUND");
export const badInput = make("BAD_USER_INPUT");         // validation errors
