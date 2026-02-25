import { NextResponse } from "next/server";

export async function GET() {
  try {
    const response = NextResponse.json({
      ok: true,
      message: "Logout successful!",
    });

    response.cookies.set("accessToken", "", { expires: new Date(0) });
    response.cookies.set("refreshToken", "", { expires: new Date(0) });

    return response;
  } catch (error) {
    console.error("error", error);
    return NextResponse.json({
      ok: false,
      error: "An error occurred",
    });
  }
}
