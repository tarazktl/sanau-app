// import { NextRequest, NextResponse } from "next/server";
// import { AUTH_TOKEN_COOKIE, HOME_PAGE_PATH } from "./shared/constants";
// import { jwtDecode } from "jwt-decode";
// import { checkTokenExpiration } from "./entities/auth/lib/token.model";
// import { createUserByToken } from "./entities/auth/lib/user.model";
// import { decodeToken } from "./entities/auth/lib/token.model";
// import { getRowAccessTokenByReq } from "./entities/auth/lib/accessToken.model";

// interface DecodedToken {
//   unique_name?: string; // e.g. email
//   nameid?: string; // e.g. user ID
//   role?: string; // e.g. "Seller"
//   nbf?: number; // not before
//   exp?: number; // expiration (in seconds)
//   iat?: number; // issued at
//   iss?: string; // issuer
// }

// const isAuthRoute = (req: NextRequest) => {
//   const pathname = req.nextUrl.pathname;
//   return pathname.startsWith("/auth");
// };

// export default async function middleware(request: NextRequest) {
//   const pathname = request.nextUrl.pathname;

//   const isAuthPage = pathname.includes("/auth");

//   const authTokenCookie = await request.cookies.get(AUTH_TOKEN_COOKIE)?.value;

//   if (authTokenCookie) {
//     const decodedToken = decodeToken(authTokenCookie);
//     console.log("decodedToken", decodedToken);
//     const token = checkTokenExpiration(decodedToken);
//     // console.log("token", token);
//     // const user = createUserByToken(token);

//     // console.log("user", user);

//     if (!token) {
//       console.log("user not found");
//       return NextResponse.redirect(new URL("/auth/sign-in", request.nextUrl));
//     }

//     if (token && isAuthRoute(request)) {
//       console.log("user found and redirecting to main");
//       return NextResponse.redirect(new URL("/main", request.nextUrl.origin));
//     }
//   }

//   if (!authTokenCookie && !isAuthPage) {
//     console.log("no auth token and redirecting to sign in");
//     return NextResponse.redirect(new URL("/auth/sign-in", request.nextUrl));
//   }

//   // if (isAuthPage && authTokenCookie) {
//   //   return NextResponse.redirect(new URL("/main", request.nextUrl.origin));
//   // }

//   // if (!isAuthPage && !authTokenCookie) {
//   //   return NextResponse.redirect(new URL("/auth/sign-in", request.nextUrl));
//   // }
// }

// export const config = {
//   matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
// };
