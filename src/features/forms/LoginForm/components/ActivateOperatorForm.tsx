'use client';

import classes from '../styles/auth.module.css';

import {
	Box,
	Button,
	PasswordInput,
	Text,
	TextInput,
	rem,
} from '@mantine/core';
import { useForm, zodResolver } from '@mantine/form';
import { useMediaQuery } from '@mantine/hooks';
import {
	IconAt,
	IconCheck,
	IconEye,
	IconEyeOff,
	IconKey,
	IconLock,
} from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';

import { useRouter, useSearchParams } from 'next/navigation';

import { useEffect } from 'react';

import { activateOperator } from '@/entities/auth';

import {
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
	useFocusOnMount,
} from '@/shared';

// путь поправь под свой barrel
import { getValidationSchema } from '../utils';

interface IActivateFormValues {
	login: string;
	password: string;
	passwordConfirm: string;
}

// если хочешь валидацию (логин/пароль) как в SignIn

export const ActivateOperatorForm: TReactFC = () => {
	const ref = useFocusOnMount();
	const { push } = useRouter();
	const searchParams = useSearchParams();
	const hash = searchParams.get('hash') ?? '';

	const isMobile = useMediaQuery('(max-width: 48em)');

	const form = useForm<IActivateFormValues>({
		initialValues: {
			login: '',
			password: '',
			passwordConfirm: '',
		},
		// при необходимости – включи/отредактируй схему
		// validate: zodResolver(getValidationSchema()),
		validate: {
			passwordConfirm: (value, values) => {
				if (value !== values.password) {
					return 'Пароли не совпадают';
				}
				return null;
			},
		},
	});

	const { mutate, isPending } = useMutation({
		mutationKey: ['activate-operator'],
		mutationFn: activateOperator,
		onSuccess(data) {
			showSuccessNotification({
				updateId: 'activateOperator',
				notificationProps: {
					title: 'Успешно',
					message: data.message ?? 'Аккаунт успешно активирован',
				},
			});

			push('/auth/sign-in');
		},
		onError: (error: any) => {
			showErrorNotification({
				updateId: 'activateOperator',
				notificationProps: {
					title: 'Ошибка активации',
					message: error?.message ?? 'Не удалось активировать аккаунт',
				},
			});
		},
	});

	const handleSubmit = ({ login, password }: IActivateFormValues) => {
		showLoadingNotification({
			notificationProps: {
				id: 'activateOperator',
				title: 'Активация аккаунта',
				message: 'Пожалуйста, подождите...',
			},
		});

		mutate({
			hash,
			login: login.trim().toLowerCase(),
			password,
		});
	};

	const iconLock = (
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

	// Если хэш обязателен — можно подсветить ошибку/запретить сабмит:
	useEffect(() => {
		if (!hash) {
			showErrorNotification({
				updateId: 'activateOperator',
				notificationProps: {
					title: 'Ошибка',
					message:
						'Отсутствует параметр активации (hash). Проверьте ссылку из письма.',
				},
			});
		}
	}, [hash]);

	return (
		<Box w="100%" maw={isMobile ? '100%' : 600}>
			<Text
				ta="start"
				fz={isMobile ? 24 : 36}
				fw={700}
				mb={0}
				c={isMobile ? 'white ' : 'black'}
			>
				Активация аккаунта
			</Text>
			<Text mb={isMobile ? 20 : 45} fz={16} c={isMobile ? 'white ' : 'black'}>
				Установите логин и пароль для входа в платформу SANAU SaaS
			</Text>

			<form onSubmit={form.onSubmit(handleSubmit)}>
				<TextInput
					mb={20}
					placeholder="Логин"
					ref={ref}
					disabled={isPending || !hash}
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
					disabled={isPending || !hash}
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
					leftSection={iconLock}
					{...form.getInputProps('password')}
					classNames={{
						input: classes.textInput,
						innerInput: classes.textInputInner,
						section: classes.textInputSection,
					}}
				/>
				<PasswordInput
					mb={20}
					placeholder="Повторите пароль"
					disabled={isPending || !hash}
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
					leftSection={iconLock}
					{...form.getInputProps('passwordConfirm')}
					classNames={{
						input: classes.textInput,
						innerInput: classes.textInputInner,
						section: classes.textInputSection,
					}}
				/>

				<Button
					leftSection={<IconKey />}
					className={classes.button}
					type="submit"
					color="blue.8"
					fullWidth
					loading={isPending}
					mb="md"
					disabled={!hash}
				>
					Активировать
				</Button>
			</form>
		</Box>
	);
};
