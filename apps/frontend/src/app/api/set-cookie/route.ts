/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const val = await request.json();

    const response = NextResponse.json({
      ok: true,
      message: "Login successful!",
    });

    if (val) {
      if (val?.accessToken) {
        const accessToken = val.accessToken;
        response.cookies.set("accessToken", accessToken);
      }

      if (val?.refreshToken) {
        const refreshToken = val.refreshToken;
        response.cookies.set("refreshToken", refreshToken);
      }
    }

    return response;
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      {
        ok: false,
        error: error.message || "An error occurred",
      },
      { status: 500 }
    );
  }
}
