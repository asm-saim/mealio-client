import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureMongo } from "@/lib/mongodb";

const handlers = toNextJsHandler(auth);

export async function GET(request: Request) {
  await ensureMongo();
  return handlers.GET(request);
}

export async function POST(request: Request) {
  await ensureMongo();
  return handlers.POST(request);
}
