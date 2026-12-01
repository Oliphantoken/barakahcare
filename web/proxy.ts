// import { NextResponse, type NextRequest } from "next/server";

// const PROTECTED_ROUTES = [
//   "/dashboard",
//   "/profile",
//   "/errands",
// ];

// const AUTH_ROUTES = ["/auth?mode=login","/auth?mode=register", "/login?useCookies=true"];

// export function proxy(request: NextRequest) {
//   const { pathname } = request.nextUrl;

//   const hasSessionCookie = request.cookies.has(
//     ".AspNetCore.Identity.Application"
//   );

//   const isProtected = PROTECTED_ROUTES.some(
//     (route) => pathname === route || pathname.startsWith(`${route}/`)
//   );

//   const isAuthRoute = AUTH_ROUTES.some(
//     (route) => pathname === route || pathname.startsWith(`${route}/`)
//   );

//   if (isProtected && !hasSessionCookie) {
//     const loginUrl = new URL("/auth?mode=login", request.url);
//     loginUrl.searchParams.set("redirectedFrom", pathname);
//     return NextResponse.redirect(loginUrl);
//   }

//   if (isAuthRoute && hasSessionCookie) {
//     return NextResponse.redirect(new URL("/dashboard", request.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     "/dashboard/:path*",
//     "/profile/:path*",
//     "/errands/:path*",
//   ],
// };