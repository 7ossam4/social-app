import type { Context } from "../context.js";

export type Resolver = (parent: any, args: any, ctx: Context) => unknown;
export type ResolverModule = Record<string, Record<string, Resolver>>;
