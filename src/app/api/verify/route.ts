import { jwtDecode } from 'jwt-decode';
import { NextApiRequest, NextApiResponse } from 'next';
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest, res: NextApiResponse) {
	const { token } = await req.json();

	if (!token) {
		return Response.json({ error: 'Token is required' }, { status: 400 });
	}

	try {
		const decoded = jwtDecode(token);
		const currentTime = Math.floor(Date.now() / 1000);
		if (decoded.exp && decoded.exp < currentTime) {
			return Response.json(
				{ error: 'Token is expired', isValid: false },
				{ status: 401 },
			);
		}

		return Response.json(
			{
				message: 'Token is valid',
				isValid: true,
			},
			{ status: 200 },
		);
	} catch (error) {
		console.error(error);
		return Response.json(
			{
				error: 'Invalid token',
				isValid: false,
			},
			{ status: 400 },
		);
	}
}
