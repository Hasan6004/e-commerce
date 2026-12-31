import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return NextResponse.json({ error: "درخواست نامعتبر" }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: "درخواست نامعتبر" }, { status: 403 });
      }
    }

    const response = NextResponse.json({
      message: "Logout successful",
      success: true,
    });

    response.cookies.set("token", "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      expires: new Date(0),
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.json(
      {
        message: "Logout failed",
      },
      { status: 500 },
    );
  }
}
