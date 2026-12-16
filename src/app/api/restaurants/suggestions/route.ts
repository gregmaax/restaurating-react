import { type NextRequest } from "next/server";
import NextAuth from "next-auth";
import authConfig from "~/auth.config";
import { db } from "~/server/db";
import { searchDirectory } from "~/server/restaurant-directory";

// The public directory only needs a valid session. Use the same JWT verification
// as the proxy without refreshing the profile and OAuth account on every keystroke.
const { auth } = NextAuth(authConfig);

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });

  const name = request.nextUrl.searchParams.get("name") ?? "";
  return Response.json(await searchDirectory(db, name), {
    headers: { "Cache-Control": "private, max-age=300" },
  });
}
