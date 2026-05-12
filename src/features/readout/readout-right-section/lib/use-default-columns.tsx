// src/features/readout/readout-right-section/ui/use-default-columns.ts
'use client';

import { Anchor, CopyButton, Group, Text, Tooltip } from '@mantine/core';
import { IconAd2, IconGauge } from '@tabler/icons-react';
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
import { IReadoutMeter } from '@/entities/readout/types/readout-meter-type';

import {
	CustomBadge,
	PAGE_SIZE,
	TMeterType,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';

import { useSelectedMetersStore } from '../../readout-detail/lib/selected-meters-store';

import { useBaseColumns } from './use-base-columns';

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// src/features/readout/readout-right-section/ui/use-default-columns.ts

// ── утилиты для безопасного диапазона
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

export const useDefaultColumns = () => {
	const baseColumns = useBaseColumns();
	const params = useSearchParams();
	const { meterType } = useParams<{ meterType: TMeterType }>();
	const { push } = useRouter();
	const pathname = usePathname();

	// единый источник query-значений
	const { values } = useReadoutQuery({
		period: 'DAILY',
		param: 'ALL',
	});

	// безопасные даты (всегда валидные ISO)
	const safeDates = useMemo(
		() => normalizeRange(values.period, values.dateFrom, values.dateTo),
		[values.period, values.dateFrom, values.dateTo]
	);

	const meterStatus = params.get('meterStatus') || 'ALL';
	const selectedStructure = params.get('selectedStructure') || '';
	const pageFromQuery = Number(params.get('page') || 1);

	console.log('pageFromQuery', pageFromQuery);

	const recordsPerPage = Number(params.get('recordsPerPage') || PAGE_SIZE);
	// выбранные ID из стора
	const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);
	const hasSelection = selectedMeterIds.length > 0;
	const [queryParams, setQueryParams] = useQueryStates({
		searchQueryText: parseAsString.withDefault(''),
	});

	// получить токен и перейти на деталь по одному счётчику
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
					activeSelectedMeterId: '', // в режиме "все" не навязываем активный
					selectedStructure,
					meterStatus,
					period: values.period,
					param: values.param ?? 'ALL',
					dateFrom: safeDates.dateFrom,
					dateTo: safeDates.dateTo,
					page: pageFromQuery.toString(),
					searchQueryText: queryParams.searchQueryText,
					isSelectAll: 'true', // смарт-логика на детале сама подстроится при одном счётчике
				});

				push(`/readout/${meterType}/detail?${sp.toString()}`);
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

			// токен для ОДНОГО счётчика
			getMeterIdsTokenMutate({ meterIds: [meterId] });
		},
		[getMeterIdsTokenMutate]
	);

	const columns = useMemo<DataTableColumn<IReadoutMeter>[]>(() => {
		return [
			{
				accessor: 'number',
				title: '№',
				draggable: true,
				toggleable: true,
				render: (record: IReadoutMeter, index: number) => (
					<Text fz={13}>
						{(pageFromQuery - 1) * recordsPerPage + (index + 1)}
					</Text>
				),
			},
			...(meterType === 'electric'
				? [
						{
							accessor: 'substationName',
							title: 'ТП',
							draggable: true,
							toggleable: true,
							sortable: true,
							width: 150,
							render: ({
								substationName,
							}: {
								substationName: string | null;
							}) => <Text fz={13}>{substationName ?? '-'}</Text>,
						},
						{
							accessor: 'feederName',
							title: 'Фидер',
							draggable: true,
							toggleable: true,
							width: 150,
							render: ({ feederName }: { feederName: string | null }) => (
								<Text fz={13}>{feederName ?? '-'}</Text>
							),
						},
					]
				: []),

			{
				accessor: 'serialNumber',
				title: 'Серийный номер',
				sortable: true,
				draggable: true,
				toggleable: true,
				render: ({ serialNumber, title, id, isFider, isMain }) =>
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
							<Group gap="xs">
								{isFider && <IconAd2 size={16} />}
								{isMain && <IconGauge size={16} />}
								<Text fw={isFider || isMain ? 'bold' : 'normal'} fz={13}>
									{serialNumber ?? title}
								</Text>
							</Group>
						</Anchor>
					),
			},
			{
				accessor: 'ip',
				title: 'IP адрес',
				draggable: true,
				toggleable: true,
				// width: 180,
				render: ({ ip }: { ip: string | null }) => {
					if (!ip) {
						return <Text fz={13}>-</Text>;
					}
					return (
						<Group gap={4} wrap="nowrap" align="center">
							<CopyButton value={ip} timeout={2000}>
								{({ copied, copy }) => (
									<Tooltip
										label={copied ? 'Скопировано' : 'Скопировать'}
										withArrow
										position="right"
									>
										{/* <ActionIcon
											color={copied ? 'teal' : 'gray'}
											variant="subtle"
											onClick={(e) => {
												e.stopPropagation();
												copy();
											}}
										>
											{copied ? (
												<IconCheck size={16} />
											) : (
												<IconCopy size={16} />
											)}
										</ActionIcon> */}
										<Text
											fz={13}
											c={copied ? 'teal' : 'black'}
											onClick={(e) => {
												e.stopPropagation();
												copy();
											}}
										>
											{ip}
										</Text>
									</Tooltip>
								)}
							</CopyButton>
						</Group>
					);
				},
			},
			...(meterType === 'electric'
				? [
						{
							accessor: 'relayStatus',
							title: 'Состояние реле',
							sortable: true,
							draggable: true,
							toggleable: true,
							width: 200,
							render: ({ relay }: { relay: boolean | null }) => (
								<CustomBadge
									label={
										relay === null
											? 'Неизвестно'
											: relay === true
												? 'Включено'
												: 'Отключено'
									}
									color={
										relay === null
											? '#f4f4f4'
											: relay === true
												? '#CCF4B8'
												: '#FFE8E4'
									}
									boxColor={
										relay === null
											? '#b8b8b8'
											: relay === true
												? '#58A337'
												: '#FF4243'
									}
								/>
							),
						},
					]
				: []),
			...baseColumns,
		];
	}, [
		baseColumns,
		hasSelection,
		isGetTokenPending,
		handleOpenOne,
		meterType,
		pageFromQuery,
		recordsPerPage,
	]);

	return columns;
};
