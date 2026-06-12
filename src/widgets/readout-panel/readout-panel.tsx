'use client';

import { Box, Button, Grid, Group, LoadingOverlay } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
	IconArrowMoveRightFilled,
	IconSettingsAutomation,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRouter } from 'next/navigation';

import { useCallback, useMemo, useTransition } from 'react';

import page from '@/app/(main-layout)/page';

import { useReadoutQuery } from '@/features/readout/hooks/useReadoutQuery';
import { useSelectedMetersStore } from '@/features/readout/readout-detail/lib/selected-meters-store';
import { ReadoutLeftSection } from '@/features/readout/readout-left-section/readout-left-section.ui';
import { ReadoutRightSection } from '@/features/readout/readout-right-section/readout-right-section';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import {
	getMeterIdsToken,
	getReadoutIntegration,
	getReadoutMeters,
} from '@/entities/readout/api';
import { convertIntegrationToReadoutPage } from '@/entities/readout/lib';

import {
	HeaderTitle,
	ICON_SIZE,
	MeterTypeTabs,
	TMeterType,
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
	useMeterTypeAccessGuard,
} from '@/shared';

export const ReadoutPanel: TReactFC = () => {
	useMeterTypeAccessGuard({ path: 'readout' });

	// 1) Единый источник query-значений + дефолты
	const { values } = useReadoutQuery({
		period: 'DAILY',
		param: 'ALL',
		// dateFrom/dateTo дефолтятся внутри хука (см. реализацию из прошлой ветки),
		// если хочешь — передай здесь ISO-строки "месяц назад" и "сейчас".
	});

	// 2) Выбранные ID из стора (селекторы + shallow, чтобы не ререндерить лишний раз)
	const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);

	const hasSelection = selectedMeterIds.length > 0;
	const firstSelectedId = selectedMeterIds[0];

	const queryClient = useQueryClient();
	const { push } = useRouter();
	const [isNavigating, startTransition] = useTransition();

	const clampDatesForPeriod = (
		period: string,
		fromISO: string,
		toISO: string
	) => {
		if (period === 'HOURLY') {
			return { dateFrom: fromISO, dateTo: toISO };
		}
		const from = new Date(fromISO);
		from.setHours(0, 0, 0, 0);
		const to = new Date(toISO);
		to.setHours(23, 59, 59, 999);
		return { dateFrom: from.toISOString(), dateTo: to.toISOString() };
	};

	// ReadoutPanel.tsx — добавь над компонентом или в utils
	const isValidIso = (v?: string | null) =>
		!!v && !Number.isNaN(new Date(v).getTime());

	const monthAgo = (base = new Date()) => {
		const d = new Date(base);
		d.setMonth(d.getMonth() - 1);
		return d;
	};

	const toIsoStartOfDay = (d: Date) => {
		const x = new Date(d);
		x.setHours(0, 0, 0, 0);
		return x.toISOString();
	};
	const toIsoEndOfDay = (d: Date) => {
		const x = new Date(d);
		x.setHours(23, 59, 59, 999);
		return x.toISOString();
	};

	const normalizeRange = (
		period: string,
		rawFrom?: string | null,
		rawTo?: string | null
	) => {
		// дефолты
		const defTo = new Date();
		const defFrom = monthAgo(defTo);

		// берём валидные ISO или дефолты
		const baseFrom = isValidIso(rawFrom)
			? new Date(rawFrom as string)
			: defFrom;
		const baseTo = isValidIso(rawTo) ? new Date(rawTo as string) : defTo;

		// порядок (на всякий случай)
		const from = baseFrom.getTime() <= baseTo.getTime() ? baseFrom : baseTo;
		const to = baseFrom.getTime() <= baseTo.getTime() ? baseTo : baseFrom;

		// для не-часовых — схлопываем до границ суток
		if (period === 'HOURLY' || period === 'QUARTERLY') {
			return { dateFrom: from.toISOString(), dateTo: to.toISOString() };
		}
		return { dateFrom: toIsoStartOfDay(from), dateTo: toIsoEndOfDay(to) };
	};

	// Утилита сборки URL (мемоизирована)
	const buildDetailUrl = useCallback(
		(patch: Record<string, string>) => {
			const { dateFrom, dateTo } = normalizeRange(
				values.period,
				values.dateFrom,
				values.dateTo
			);

			const base = {
				selectedStructure: values.selectedStructure ?? '',
				meterStatus: values.meterStatus,
				period: values.period,
				param: values.param,
				dateFrom, // 👈 всегда валидные ISO
				dateTo, // 👈 всегда валидные ISO
				page: '0',
				...patch,
			};

			const sp = new URLSearchParams();
			Object.entries(base).forEach(([k, v]) => {
				if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
			});
			return `/readout/${values.meterType}/detail?${sp.toString()}`;
		},
		[
			values.selectedStructure,
			values.meterStatus,
			values.period,
			values.param,
			values.dateFrom,
			values.dateTo,
			values.meterType,
		]
	);

	// 3) Мутация: Считать показания
	const { mutateAsync: readoutMutateAsync, isPending: isReadoutPending } =
		useMutation({
			mutationKey: ['readout-integration'],
			mutationFn: getReadoutIntegration,
			onError: (error: any) => {
				showErrorNotification({
					updateId: 'readout-integration',
					notificationProps: {
						title: 'Ошибка считывания показаний',
						message: error?.message ?? 'Не удалось считать показания',
					},
				});
			},
		});

	const handleReadoutIntegration = useCallback(async () => {
		const { dateFrom, dateTo } = normalizeRange(
			values.period,
			values.dateFrom,
			values.dateTo
		);

		showLoadingNotification({
			notificationProps: {
				id: 'readout-integration',
				title: 'Считывание показаний',
				message: 'Пожалуйста, подождите...',
			},
		});

		// 1) Считываем показания — получаем data + graph
		const integrationResponse = await readoutMutateAsync({
			dateFrom,
			dateTo,
			timeType: values.period,
			meterIds: selectedMeterIds,
			meterType: values.meterType as TMeterType,
			parameterValue: values.param ?? 'ALL',
		});

		// 2) Получаем токен для навигации
		const { token } = await getMeterIdsToken({ meterIds: selectedMeterIds });

		showSuccessNotification({
			updateId: 'readout-integration',
			notificationProps: {
				title: 'Считывание показаний',
				message: 'Показания успешно считаны',
			},
		});

		// 3) Подставляем данные интеграции в кэш readout-data
		const convertedPage = convertIntegrationToReadoutPage(integrationResponse);
		const readoutQueryKey = [
			'readout-data',
			token,
			hasSelection ? firstSelectedId : null,
			dateFrom,
			dateTo,
			values.period,
			'',
			values.param ?? 'ALL',
		];
		queryClient.setQueryData(readoutQueryKey, {
			pages: [convertedPage],
			pageParams: [0],
		});

		// 4) Навигация на detail-страницу
		const url = buildDetailUrl({
			token,
			isSelectAll: 'true',
			...(hasSelection ? { activeSelectedMeterId: firstSelectedId } : {}),
		});

		startTransition(() => push(url));
	}, [
		readoutMutateAsync,
		selectedMeterIds,
		values.dateFrom,
		values.dateTo,
		values.period,
		values.meterType,
		values.param,
		queryClient,
		buildDetailUrl,
		hasSelection,
		firstSelectedId,
		push,
		startTransition,
	]);

	// 4) Мутация: Получить токен по списку ID
	const { mutate: getMeterIdsTokenMutate, isPending: isGetTokenPending } =
		useMutation({
			mutationKey: ['get-meter-ids-token'],
			mutationFn: getMeterIdsToken,
			onSuccess: ({ token }) => {
				showSuccessNotification({
					updateId: 'get-meter-ids-token',
					notificationProps: { title: 'Считывание показаний' },
				});

				const url = buildDetailUrl({
					token,
					isSelectAll: 'true',
					...(hasSelection ? { activeSelectedMeterId: firstSelectedId } : {}),
				});

				startTransition(() => push(url));
			},
			onError: (error: any) => {
				showErrorNotification({
					updateId: 'get-meter-ids-token',
					notificationProps: {
						title: 'Ошибка считывания показаний',
						message: error?.message ?? 'Не удалось получить токен',
					},
				});
			},
		});

	const handleGetMeterIdsToken = useCallback(async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'get-meter-ids-token',
				title: 'Считывание показаний',
				message: 'Пожалуйста, подождите...',
			},
		});

		getMeterIdsTokenMutate({ meterIds: selectedMeterIds });
	}, [getMeterIdsTokenMutate, selectedMeterIds]);

	// 5) Кнопочные стейты (мемо)
	const disableShow = useMemo(
		() => !hasSelection || isGetTokenPending,
		[hasSelection, isGetTokenPending]
	);
	const disableRead = useMemo(
		() => !hasSelection || isReadoutPending,
		[hasSelection, isReadoutPending]
	);

	const isMobile = useMediaQuery('(max-width: 48em)');

	return (
		<Box pos="relative" p={0}>
			<LoadingOverlay
				visible={isReadoutPending || isNavigating}
				zIndex={10}
				overlayProps={{ radius: 'sm', blur: 2 }}
			/>

			<AdminLayoutHeaderPortal>
				<Group justify="space-between" w="100%">
					<HeaderTitle title="Считывание показаний" />
					<Group wrap="nowrap" w={isMobile ? '100%' : undefined}>
						<Button
							fullWidth={isMobile}
							disabled={disableShow}
							leftSection={<IconArrowMoveRightFilled size={ICON_SIZE} />}
							onClick={handleGetMeterIdsToken}
						>
							Показать
						</Button>
						<Button
							fullWidth={isMobile}
							disabled={disableRead}
							leftSection={<IconSettingsAutomation size={ICON_SIZE} />}
							onClick={handleReadoutIntegration}
						>
							Считать показания
						</Button>
					</Group>
				</Group>
			</AdminLayoutHeaderPortal>

			<MeterTypeTabs path="readout" />

			<Grid columns={13} gutter="md">
				{/* ЛЕВАЯ колонка: на мобилке на всю ширину и вторая по порядку */}
				<Grid.Col span={{ base: 13, md: 4 }}>
					<ReadoutLeftSection />
				</Grid.Col>

				{/* ПРАВАЯ колонка: на мобилке на всю ширину и первая по порядку */}
				<Grid.Col span={{ base: 13, md: 9 }}>
					<ReadoutRightSection />
				</Grid.Col>
			</Grid>
		</Box>
	);
};
