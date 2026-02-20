// src/features/readout/readout-right-section/ui/use-water-columns.ts
'use client';

import { Anchor, Box, Text, Tooltip } from '@mantine/core';
import {
	IconAlertTriangle,
	IconBattery1,
	IconBattery4,
	IconCircleCheck,
} from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';
import { DataTableColumn } from 'mantine-datatable';
import { parseAsString, useQueryStates } from 'nuqs';

import {
	useParams,
	usePathname,
	useRouter,
	useSearchParams,
} from 'next/navigation';

import { useCallback, useMemo } from 'react';

import { useReadoutQuery } from '@/features/readout/hooks/useReadoutQuery';

import { getMeterIdsToken } from '@/entities/readout/api';
import { IReadoutMeter } from '@/entities/readout/types';

import {
	TMeterType,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';

import { useSelectedMetersStore } from '../../readout-detail/lib/selected-meters-store';

import { useBaseColumns } from './use-base-columns';

// src/features/readout/readout-right-section/ui/use-water-columns.ts

// src/features/readout/readout-right-section/ui/use-water-columns.ts

// src/features/readout/readout-right-section/ui/use-water-columns.ts

// ── те же утилиты, что и в useDefaultColumns ────────────────────────────────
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

// ─────────────────────────────────────────────────────────────────────────────

export const useWaterColumns = () => {
	const baseColumns = useBaseColumns();

	const params = useSearchParams();
	const pathname = usePathname();
	const { meterType } = useParams<{ meterType: TMeterType }>();
	const { push } = useRouter();

	// query-параметры для деталки
	const { values } = useReadoutQuery({
		period: 'DAILY',
		param: 'ALL',
	});

	const safeDates = useMemo(
		() => normalizeRange(values.period, values.dateFrom, values.dateTo),
		[values.period, values.dateFrom, values.dateTo]
	);

	const meterStatus = params.get('meterStatus') || 'ALL';
	const selectedStructure = params.get('selectedStructure') || '';

	// выбранные ID из стора
	const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);
	const hasSelection = selectedMeterIds.length > 0;

	const [queryParams] = useQueryStates({
		searchQueryText: parseAsString.withDefault(''),
	});

	// тот же мутейшн, что и в useDefaultColumns
	const { mutate: getMeterIdsTokenMutate, isPending: isGetTokenPending } =
		useMutation({
			mutationKey: ['get-meter-ids-token'],
			mutationFn: getMeterIdsToken,
			onSuccess: ({ token }) => {
				showSuccessNotification({
					updateId: 'get-meter-ids-token',
					notificationProps: { title: 'Считывание показаний' },
				});

				const sp = new URLSearchParams({
					token,
					activeSelectedMeterId: '',
					selectedStructure,
					meterStatus,
					period: values.period,
					param: values.param ?? 'ALL',
					dateFrom: safeDates.dateFrom,
					dateTo: safeDates.dateTo,
					page: '0',
					searchQueryText: queryParams.searchQueryText,
					isSelectAll: 'true',
				});

				if (pathname.includes('readout')) {
					push(`/readout/${meterType}/detail?${sp.toString()}`);
				} else {
					push(`/monitoring/${meterType}/detail?${sp.toString()}`);
				}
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

	const handleOpenOne = useCallback(
		(meterId: string) => {
			showLoadingNotification({
				notificationProps: {
					id: 'get-meter-ids-token',
					title: 'Считывание показаний',
					message: 'Пожалуйста, подождите...',
				},
			});

			getMeterIdsTokenMutate({ meterIds: [meterId] });
		},
		[getMeterIdsTokenMutate]
	);

	// ── столбцы воды ─────────────────────────────────────────────
	const columns = useMemo<DataTableColumn<IReadoutMeter>[]>(() => {
		const serialNumberColumn: DataTableColumn<IReadoutMeter> = {
			accessor: 'serialNumber',
			title: 'Серийный номер',
			sortable: true,
			draggable: true,
			toggleable: true,
			render: ({ serialNumber, title, id }) =>
				hasSelection || pathname.includes('monitoring') ? (
					<Text fz={13}>{serialNumber ?? title}</Text>
				) : (
					<Anchor
						c="blue.9"
						underline="always"
						onClick={(e) => {
							e.stopPropagation();
							if (!isGetTokenPending) handleOpenOne(id);
						}}
					>
						<Text fz={13}>{serialNumber ?? title}</Text>
					</Anchor>
				),
		};

		const electricityColumns: DataTableColumn<IReadoutMeter>[] = [
			{
				accessor: 'electricityBattery',
				title: 'Батарея',
				draggable: true,
				toggleable: true,
				render: ({ electricityBattery }) => (
					<Box w={70}>
						{electricityBattery !== null ? (
							electricityBattery <= 40 ? (
								<IconBattery1 color="red" />
							) : (
								<IconBattery4 color="green" />
							)
						) : null}
					</Box>
				),
			},
		];

		const meterState: DataTableColumn<IReadoutMeter>[] = [
			{
				accessor: 'flowSensorFailureOrAtcAlarm',
				title: 'Состояние',
				draggable: true,
				toggleable: true,
				render: ({
					flowSensorFailureOrAtcAlarm,
					temperatureSensorFaultAlarm,
					waterPipeLeakageFaultAlarm,
					valveFailureAlarm,
					electricityBattery,
					reverseFlowAlarm,
				}) => {
					const alertMessage = (): string[] => {
						const errorText: string[] = [];
						if (flowSensorFailureOrAtcAlarm) {
							errorText.push('Ошибка датчика расхода');
						}
						if (temperatureSensorFaultAlarm) {
							errorText.push('Ошибка датчика температуры');
						}
						if (waterPipeLeakageFaultAlarm) {
							errorText.push('Ошибка магнитных помех');
						}
						if (valveFailureAlarm) {
							errorText.push('Ошибка клапана');
						}
						if (electricityBattery !== null && electricityBattery < 20) {
							errorText.push('Низкий заряд батареи');
						}
						if (reverseFlowAlarm) {
							errorText.push('Неисправность обратного потока');
						}
						return errorText;
					};

					const hasError =
						flowSensorFailureOrAtcAlarm ||
						temperatureSensorFaultAlarm ||
						waterPipeLeakageFaultAlarm ||
						valveFailureAlarm ||
						(electricityBattery !== null && electricityBattery < 20) ||
						reverseFlowAlarm;

					return (
						<Box w={90}>
							{hasError ? (
								<Tooltip
									label={alertMessage().map((item) => item + '\n')}
									multiline
								>
									<IconAlertTriangle color="red" size={14} />
								</Tooltip>
							) : (
								<IconCircleCheck size={16} color="green" />
							)}
						</Box>
					);
				},
			},
		];

		return [
			serialNumberColumn,
			...baseColumns,
			...electricityColumns,
			...meterState,
		];
	}, [baseColumns, hasSelection, isGetTokenPending, handleOpenOne]);

	return columns;
};
