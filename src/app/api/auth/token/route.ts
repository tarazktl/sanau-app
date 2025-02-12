import { jwtDecode } from 'jwt-decode';

export async function POST(req: Request) {
	const { token } = await req.json();

	if (!token) {
		return Response.json({ message: 'Токен не найден' }, { status: 400 });
	}

	try {
		const decoded = jwtDecode(token);
		const currentTime = Math.floor(Date.now() / 1000);

		if (decoded.exp && decoded.exp < currentTime) {
			return Response.json(
				{ message: 'Token is expired', isValid: false },
				{ status: 200 }
			);
		}

		return Response.json(
			{ message: 'Token is valid', isValid: true },
			{ status: 200 }
		);
	} catch (error) {
		return Response.json(
			{ message: 'Ошибка', isValid: false },
			{ status: 500 }
		);
	}
}
