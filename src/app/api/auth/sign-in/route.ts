import { AxiosError } from "axios";

import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { AUTH_TOKEN_COOKIE } from "@/shared/constants/authTokenCookie";
import { authBaseApi } from "@/shared";

export async function POST(req: NextRequest) {
  const { login, password } = await req.json();
  const cookieStore = await cookies();

  try {
    const response = await authBaseApi(`account/login`, {
      method: "POST",
      body: {
        login,
        password,
      },
    });

    console.log("response = ", response);

    const accessToken = response.accessToken;
    const refreshToken = response.refreshToken;

    await cookieStore.set(AUTH_TOKEN_COOKIE, accessToken, {
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });

    return NextResponse.json({ message: "Успешно" }, { status: 200 });
  } catch (error) {
    console.log("error = ", error);

    if (error instanceof AxiosError) {
      if (error.response?.status === 400) {
        return Response.json(error, { status: 400 });
      }

      if (error.response?.status === 401) {
        return Response.json(error, { status: 401 });
      }
      if (error.response?.status === 404) {
        return Response.json(error, { status: 404 });
      }

      return Response.json({ message: error }, { status: 500 });
    }
  }
}
