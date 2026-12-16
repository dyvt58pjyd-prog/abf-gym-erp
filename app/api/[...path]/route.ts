import type { NextRequest } from "next/server";
import { handle } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = (req: NextRequest) => handle(req);
export const POST = (req: NextRequest) => handle(req);
export const PUT = (req: NextRequest) => handle(req);
export const DELETE = (req: NextRequest) => handle(req);
