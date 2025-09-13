import classes from '../styles/auth.module.css';

import {
	Anchor,
	Box,
	Button,
	Group,
	Paper,
	PasswordInput,
	Stack,
	Text,
	TextInput,
	Title,
	rem,
} from '@mantine/core';
import { useForm, zodResolver } from '@mantine/form';
import { useMediaQuery } from '@mantine/hooks';
import { IconAt, IconEye, IconEyeOff, IconLock } from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';
import { setCookie } from 'cookies-next';

import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useState } from 'react';

import { loginUser } from '@/entities/auth';

import {
	AUTH_TOKEN_COOKIE,
	FullPageCenter,
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
	useFocusOnMount,
} from '@/shared';

import { initialValues } from '../constants';
import { ILoginFormValues } from '../types';
import { getValidationSchema } from '../utils';

export const SignInForm: TReactFC = () => {
	const ref = useFocusOnMount();

	const { mutate, isPending } = useMutation({
		mutationKey: ['login'],
		mutationFn: loginUser,
		onSuccess(data, variables, context) {
			console.log('data = ', data);
			setCookie(AUTH_TOKEN_COOKIE, data?.accessToken, {
				path: '/',
				maxAge: 60 * 60 * 24 * 30, // 30 days
				// sameSite: "strict",
				// secure: process.env.NODE_ENV === "production",
			});

			showSuccessNotification({
				updateId: 'login',
				notificationProps: {
					title: 'Успешно',
					message: 'Вы успешно вошли в систему',
				},
			});

			push('/');
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'login',
				notificationProps: {
					title: 'Ошибка при входе в систему',
					message: error.message ?? 'Не удалось войти',
				},
			});
		},
	});

	const { push } = useRouter();
	const isMobile = useMediaQuery('(max-width: 48em)');

	const form = useForm<ILoginFormValues>({
		// validate: zodResolver(getValidationSchema()),
		initialValues,
		validate: zodResolver(getValidationSchema()),
	});

	const handleSubmit = async ({ login, password }: ILoginFormValues) => {
		showLoadingNotification({
			notificationProps: {
				id: 'login',
				title: 'Вход в систему',
				message: 'Вход в систему',
			},
		});

		await mutate({
			login: login.trim().toLowerCase(),
			password,
		});
	};

	const icon = (
		<IconLock
			style={{
				width: isMobile ? rem(20) : rem(40),
				height: isMobile ? rem(20) : rem(40),
				color: '#000',
			}}
			stroke={2}
		/>
	);

	const iconAt = (
		<IconAt
			style={{
				width: isMobile ? rem(20) : rem(40),
				height: isMobile ? rem(20) : rem(40),
				color: '#000',
			}}
			stroke={2}
		/>
	);

	return (
		<Box w={'100%'} maw={isMobile ? '100%' : 600}>
			<Text
				ta="start"
				fz={isMobile ? 24 : 36}
				fw={700}
				mb={0}
				c={isMobile ? 'white ' : 'black'}
			>
				Авторизация
			</Text>
			<Text mb={isMobile ? 20 : 45} fz={16} c={isMobile ? 'white ' : 'black'}>
				Вход в платформу SANAU SaaS
			</Text>

			<form onSubmit={form.onSubmit(handleSubmit)}>
				<TextInput
					mb={20}
					placeholder="Логин"
					ref={ref}
					disabled={isPending}
					leftSection={iconAt}
					{...form.getInputProps('login')}
					classNames={{
						input: classes.textInput,
						section: classes.textInputSection,
					}}
				/>
				<PasswordInput
					mb={20}
					placeholder="Пароль"
					//rightSection={<></>}
					radius={20}
					visibilityToggleIcon={({ reveal }) =>
						reveal ? (
							<IconEye
								style={{ width: rem(40), height: rem(40), color: '#000' }}
								stroke={2}
							/>
						) : (
							<IconEyeOff
								style={{ width: rem(40), height: rem(40), color: '#000' }}
								stroke={2}
							/>
						)
					}
					disabled={isPending}
					{...form.getInputProps('password')}
					leftSection={icon}
					classNames={{
						input: classes.textInput,
						innerInput: classes.textInputInner,
						section: classes.textInputSection,
					}}
				/>

				<Button
					className={classes.button}
					type="submit"
					color="blue.8"
					fullWidth
					loading={isPending}
					mb="md"
				>
					Войти
				</Button>
				{/* <Group justify="flex-end">
          <Anchor fz={16} c="black">
            Забыли пароль?
          </Anchor>
        </Group> */}
			</form>
		</Box>
	);
};
