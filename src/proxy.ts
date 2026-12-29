import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser, getSessionUserId } from "@/lib/session";

const GUEST_PAGES = ["/login", "/register"];

export default async function proxy(request: NextRequest) {
  if (GUEST_PAGES.includes(request.nextUrl.pathname)) {
    if (request.method === "GET" && (await getCurrentUser())) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return;
  }

  if (!(await getSessionUserId())) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|icons|img|favicon.ico).*)"],
};
