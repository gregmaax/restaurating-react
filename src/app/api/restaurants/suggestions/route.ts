import { type NextRequest } from "next/server";
import { auth } from "~/auth";
import { db } from "~/server/db";
import { searchDirectory } from "~/server/restaurant-directory";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return new Response(null, { status: 401 });

  const name = request.nextUrl.searchParams.get("name") ?? "";
  return Response.json(await searchDirectory(db, name));
}
