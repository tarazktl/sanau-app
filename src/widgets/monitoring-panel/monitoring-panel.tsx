'use client';

import { Button, Grid, Group } from '@mantine/core';
import { IconArrowMoveRightFilled } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useParams, useRouter } from 'next/navigation';

import { useCallback, useMemo } from 'react';

import { useSelectedMetersStore } from '@/features/readout/readout-detail/lib/selected-meters-store';
import { ReadoutLeftSection } from '@/features/readout/readout-left-section/readout-left-section.ui';
import { ReadoutRightSection } from '@/features/readout/readout-right-section/readout-right-section';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import { postMonitoringToken } from '@/entities/monitoring/api/monitoring-api';
import { periodSelectData } from '@/entities/readout/lib/period-select-options';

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

// ── helpers: безопасные даты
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
	const defTo = new Date();
	const defFrom = monthAgo(defTo);

	const baseFrom = isValidIso(rawFrom) ? new Date(rawFrom as string) : defFrom;
	const baseTo = isValidIso(rawTo) ? new Date(rawTo as string) : defTo;

	const from = baseFrom.getTime() <= baseTo.getTime() ? baseFrom : baseTo;
	const to = baseFrom.getTime() <= baseTo.getTime() ? baseTo : baseFrom;

	if (period === 'HOURLY' || period === 'QUARTERLY') {
		return { dateFrom: from.toISOString(), dateTo: to.toISOString() };
	}
	return { dateFrom: toIsoStartOfDay(from), dateTo: toIsoEndOfDay(to) };
};

export const MonitoringPanel: TReactFC = () => {
	useMeterTypeAccessGuard({ path: 'monitoring' });

	const { meterType } = useParams<{ meterType: TMeterType }>();
	const { push } = useRouter();

	const now = new Date();
	const monthEarlier = monthAgo(now);

	// only IDs from store
	const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);

	const [dateFromRaw] = useQueryState('dateFrom', {
		defaultValue: monthEarlier.toISOString(),
	});
	const [dateToRaw] = useQueryState('dateTo', {
		defaultValue: now.toISOString(),
	});

	const [period] = useQueryState('period', {
		defaultValue: periodSelectData[meterType][0].value,
	});

	const [selectedStructure] = useQueryState('selectedStructure', {
		defaultValue: '',
	});

	// гарантированно валидные ISO для запроса и URL
	const { dateFrom, dateTo } = useMemo(
		() => normalizeRange(period, dateFromRaw, dateToRaw),
		[period, dateFromRaw, dateToRaw]
	);

	const queryClient = useQueryClient();

	const { mutate, isPending } = useMutation({
		mutationFn: postMonitoringToken,
		onError: (error: any) => {
			showErrorNotification({
				updateId: 'getMonitoringToken',
				notificationProps: {
					title: 'Ошибка',
					message: error?.message ?? 'Не удалось получить токен',
				},
			});
		},
		onSuccess: ({ token }) => {
			showSuccessNotification({
				updateId: 'getMonitoringToken',
				notificationProps: {
					title: 'Успешно',
					message: 'Токен получен',
				},
			});

			console.log('selectedStructure', selectedStructure);

			// кладём нормализованные даты в URL
			push(
				`/monitoring/${meterType}/detail/${token}?dateFrom=${dateFrom}&dateTo=${dateTo}&selectedStructure=${selectedStructure}`
			);
			queryClient.invalidateQueries({ queryKey: ['monitoring'] });
		},
	});

	const onGetToken = useCallback(() => {
		showLoadingNotification({
			notificationProps: {
				id: 'getMonitoringToken',
				title: 'Получение токена',
				message: 'Пожалуйста, подождите...',
			},
		});

		mutate({
			type: period as 'DAILY' | 'HOURLY',
			from: dateFrom,
			to: dateTo,
			meterIds: selectedMeterIds,
			meterType,
		});
	}, [mutate, period, dateFrom, dateTo, selectedMeterIds, meterType]);

	const disableShow = isPending || selectedMeterIds.length === 0;

	return (
		<>
			<AdminLayoutHeaderPortal>
				<Group justify="space-between">
					<HeaderTitle title="Мониторинг показаний" />
					<Group>
						<Button
							onClick={onGetToken}
							disabled={disableShow}
							leftSection={<IconArrowMoveRightFilled size={ICON_SIZE} />}
						>
							Показать
						</Button>
					</Group>
				</Group>
			</AdminLayoutHeaderPortal>

			<MeterTypeTabs path="monitoring" />
			<Grid columns={13}>
				<Grid.Col span={4}>
					<ReadoutLeftSection />
				</Grid.Col>
				<Grid.Col span={9}>
					<ReadoutRightSection />
				</Grid.Col>
			</Grid>
		</>
	);
};
