import jwt from "jsonwebtoken";
import { NextResponse, NextRequest } from "next/server";

export function isValidToken(token: string) {
  try {
    let isTokenValid = false;
    const decodedToken = jwt.decode(token) as jwt.JwtPayload;
    if (decodedToken?.exp) {
      isTokenValid = decodedToken.exp > Date.now() / 1000;
    }
    return isTokenValid;
  } catch (error) {
    console.log("error", error);
    return false;
  }
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const token = req.cookies.get("accessToken")?.value || "";

  const protectedRoutes = ["/", "/dashboard", "/tags-actions"];

  if (path.startsWith("/_next")) {
    return NextResponse.next();
  }

  if (path === "/" && isValidToken(token)) {
    const redirectUrl = `${req.nextUrl.origin}/dashboard`;
    return NextResponse.redirect(redirectUrl);
  }

  // if (path.includes("/login") && isValidToken(token)) {
  //   const redirectUrl = `${req.nextUrl.origin}/dashboard`;
  //   return NextResponse.redirect(redirectUrl);
  // }

  if (protectedRoutes.includes(path) && !isValidToken(token)) {
    const redirectUrl = `${req.nextUrl.origin}/login`;
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}
