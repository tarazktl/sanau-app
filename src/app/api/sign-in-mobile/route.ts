import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { loginUser } from "@/entities/auth"; // должен вернуть { accessToken }
import { AUTH_TOKEN_COOKIE } from "@/shared/constants/authTokenCookie";

export async function POST(req: Request) {
  const { login, password } = await req.json();

  try {
    const data = await loginUser({ login, password }); // { accessToken }

    const cookieStore = await cookies();
    cookieStore.set({
      name: AUTH_TOKEN_COOKIE,
      value: data.accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",        // если кросс-домен — "none" + secure: true
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, message: e.message ?? "Ошибка входа" },
      { status: 401 }
    );
  }
}
