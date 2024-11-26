import { NextRequest, NextResponse } from "next/server";
import { AUTH_TOKEN_COOKIE, HOME_PAGE_PATH } from "./shared/constants";

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const isAuthPage = pathname.includes("/auth");

  const authTokenCookie = await request.cookies.get(AUTH_TOKEN_COOKIE);

  if (isAuthPage && authTokenCookie?.value) {
    return NextResponse.redirect(new URL("/main", request.nextUrl.origin));
  }

  if (!isAuthPage && !authTokenCookie?.value) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.nextUrl));
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
