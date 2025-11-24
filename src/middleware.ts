import { jwtDecode } from 'jwt-decode';

import { NextRequest, NextResponse } from 'next/server';

import { AUTH_TOKEN_COOKIE, HOME_PAGE_PATH } from './shared/constants';

// Обратите внимание: правильный импорт

export function decodeToken(rawToken: string) {
	const token = jwtDecode(rawToken);
	if (!token) {
		throw new Error('Невозможно декодировать токен');
	}
	return token;
}

export function checkTokenExpiration(token: any) {
	const currentTime = Math.floor(Date.now() / 1000);
	if (token?.exp && token.exp < currentTime) {
		throw new Error('Токен просрочен');
	}
	return token;
}

export default async function middleware(request: NextRequest) {
	const pathname = request.nextUrl.pathname;
	const isAuthPage = pathname.includes('/auth');
	const authTokenCookie = await request.cookies.get(AUTH_TOKEN_COOKIE);

	const hasNotNeedToken = pathname.includes('/activate-operator');

	console.log('hasNotNeedToken', hasNotNeedToken);

	console.log('pathname', pathname);

	if (hasNotNeedToken) {
		return NextResponse.next();
	}

	try {
		if (authTokenCookie?.value) {
			const decodedToken = decodeToken(authTokenCookie.value);
			checkTokenExpiration(decodedToken);
		}
	} catch (error) {
		// Если токен невалидный или просрочен, удаляем cookie и перенаправляем на страницу логина
		const response = NextResponse.redirect(
			new URL('/auth/sign-in', request.url)
		);
		response.cookies.delete(AUTH_TOKEN_COOKIE);
		return response;
	}

	// Если пользователь аутентифицирован и пытается попасть на страницу аутентификации, перенаправляем на главную
	if (isAuthPage && authTokenCookie?.value) {
		return NextResponse.redirect(new URL(HOME_PAGE_PATH, request.url));
	}

	// Если пользователь не аутентифицирован (нет cookie) и пытается попасть на защищённую страницу, перенаправляем на страницу логина
	if (!isAuthPage && !authTokenCookie?.value) {
		return NextResponse.redirect(new URL('/auth/sign-in', request.url));
	}

	return NextResponse.next();
}

export const config = {
	matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
