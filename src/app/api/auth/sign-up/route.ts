import { AxiosError } from 'axios';

import api from '@/shared/axiosConfig/axiosConfig';

export async function POST(req: Request) {
	const { username, password } = await req.json();

	try {
		await api.post(`/auth/register`, {
			username,
			password,
		});

		return Response.json({ message: 'Успешно' }, { status: 200 });
	} catch (error) {
		if (error instanceof AxiosError) {
			console.log('error', error);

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
