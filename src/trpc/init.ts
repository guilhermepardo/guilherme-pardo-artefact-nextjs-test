import { initTRPC } from "@trpc/server";

// Setting up base TRCP initialization with no context, as this is a one use case app.

export const createTRPCContext = async (opts: { headers: Headers }) => ({});

const t = initTRPC.context<typeof createTRPCContext>().create();

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const baseProcedure = t.procedure;