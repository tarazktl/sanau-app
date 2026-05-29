'use client';

import { Box, Button, Group, LoadingOverlay } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconSettingsAutomation } from '@tabler/icons-react';
import {
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { parseAsBoolean, useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { useCallback, useEffect, useMemo } from 'react';

import { useSelectedMetersStore } from '@/features/readout/readout-detail/lib/selected-meters-store';
import { ReadoutDetail } from '@/features/readout/readout-detail/readout-detail';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import {
	getReadout,
	getReadoutFilterToken,
	getReadoutIntegration,
} from '@/entities/readout/api';
import { convertIntegrationToReadoutPage } from '@/entities/readout/lib';
import {
	IElectricReadout,
	IGasReadout,
	IIntegrationResponse,
	IWarmReadout,
	IWaterReadout,
} from '@/entities/readout/types';

import {
	ACTIVE_SELECTED_METER_ID,
	DEVICE_TYPE,
	HeaderTitle,
	ICON_SIZE,
	IS_SELECTED_ALL,
	SELECTED_METER,
	TMeterType,
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
	useQueryParam,
} from '@/shared';

export const ReadoutDetailPanel: TReactFC = () => {
	const { meterType } = useParams();
	const queryClient = useQueryClient();

	// из таблицы выделенные id (zustand)
	const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);

	// query-параметры
	const activeSelectedMeterId = useQueryParam(ACTIVE_SELECTED_METER_ID);
	const selectedStructure = useQueryParam(SELECTED_METER);
	const dateFrom = useQueryParam('dateFrom');
	const dateTo = useQueryParam('dateTo');
	const token = useQueryParam('token');
	const period = useQueryParam('period') ?? 'DAILY';
	const param = useQueryParam('param') ?? 'ALL';
	const searchQueryText = useQueryParam('searchQueryText');
	const [isSelectAll] = useQueryState(
		IS_SELECTED_ALL,
		parseAsBoolean.withDefault(false)
	);
	const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
		defaultValue: '',
	});

	// токены по типам
	const { data: tokenData } = useQuery({
		queryKey: ['token', token],
		queryFn: () => getReadoutFilterToken({ meterIdsToken: token as string }),
		enabled: !!token,
	});

	// первичная инициализация deviceType
	useEffect(() => {
		if (!deviceType && tokenData?.data?.length) {
			if (isSelectAll) {
				// Если isSelectAll=true → устанавливаем 'all'
				setDeviceType('all');
			} else {
				// Если isSelectAll=false → устанавливаем первый тип
				setDeviceType(tokenData.data[0].deviceType);
			}
		}
	}, [deviceType, isSelectAll, tokenData, setDeviceType]);

	// эффективный тип только для API (URL не трогаем)
	const effectiveDeviceType =
		deviceType === 'all'
			? (tokenData?.data?.[0]?.deviceType ?? '')
			: deviceType;

	// все id из tokenData (fallback для режима "Все")
	const allIdsFromToken = useMemo(
		() =>
			tokenData?.data?.flatMap((d) => d.meterIds.map((m) => m.meterId)) ?? [],
		[tokenData]
	);

	// итоговые meterIds для интеграции
	const meterIdsToReadout = useMemo(() => {
		const fromActive = activeSelectedMeterId ? [activeSelectedMeterId] : [];
		const fromTable = selectedMeterIds ?? [];

		if (isSelectAll) {
			const src = fromTable.length ? fromTable : allIdsFromToken;
			return Array.from(new Set(src));
		}
		return fromActive.length ? fromActive : Array.from(new Set(fromTable));
	}, [isSelectAll, activeSelectedMeterId, selectedMeterIds, allIdsFromToken]);

	// интеграция считывания
	const { mutateAsync, isPending } = useMutation({
		mutationKey: ['readout-integration'],
		mutationFn: getReadoutIntegration,
		onSuccess: (response: IIntegrationResponse) => {
			showSuccessNotification({
				updateId: 'readout-integration',
				notificationProps: {
					title: 'Считывание показаний',
					message: 'Показания успешно считаны',
				},
			});

			// Конвертируем ответ интеграции и подставляем в кэш readout-data
			const readoutQueryKey = [
				'readout-data',
				requestToken,
				requestMeterId,
				dateFrom,
				dateTo,
				period,
				effectiveDeviceType,
				param,
			];

			const convertedPage = convertIntegrationToReadoutPage(response);

			queryClient.setQueryData(readoutQueryKey, {
				pages: [convertedPage],
				pageParams: [0],
			});
		},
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

	const isCurrent = period === 'CURRENT';

	const fireIntegration = useCallback(async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'readout-integration',
				title: 'Считывание показаний',
				message: 'Пожалуйста, подождите...',
			},
		});

		await mutateAsync({
			dateFrom,
			dateTo,
			timeType: period,
			meterIds: meterIdsToReadout,
			meterType: meterType as TMeterType,
			parameterValue: param,
		});
	}, [mutateAsync, dateFrom, dateTo, period, meterIdsToReadout, meterType, param]);

	const handleReadoutIntegration = async () => {
		if (!isCurrent && (!dateFrom || !dateTo)) {
			showErrorNotification({
				updateId: 'readout-integration',
				notificationProps: {
					title: 'Считывание показаний',
					message: 'Заполните даты',
				},
			});
			return;
		}
		if (!meterIdsToReadout.length) {
			showErrorNotification({
				updateId: 'readout-integration',
				notificationProps: {
					title: 'Считывание показаний',
					message: 'Не выбраны счётчики',
				},
			});
			return;
		}

		await fireIntegration();
	};

	// Авто-запрос при выборе "Мгновенные показания" (CURRENT)
	useEffect(() => {
		if (isCurrent && meterIdsToReadout.length > 0 && !isPending) {
			fireIntegration();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isCurrent, meterIdsToReadout.length]);

	// Вычисляем правильный токен и meterId для запроса
	const requestToken = (() => {
		// Если выбран конкретный счётчик → токен не нужен
		if (activeSelectedMeterId) {
			return '';
		}

		// Если выбраны все типы → используем токен из URL
		if (deviceType === 'all') {
			return token || '';
		}

		// Если выбран конкретный тип устройства → используем токен этого типа
		const deviceToken = tokenData?.data.find(
			(item) => item.deviceType === effectiveDeviceType
		)?.token;

		return deviceToken || '';
	})();

	const requestMeterId = activeSelectedMeterId || null;

	// чтение (инфинити)
	const getInfiniteReadout = ({ pageParam }: { pageParam: number }) =>
		getReadout({
			token: requestToken,
			dateFrom: dateFrom as string,
			dateTo: dateTo as string,
			meterType: meterType as TMeterType,
			page: pageParam,
			parameterValue: param,
			timeType: period,
			deviceType: effectiveDeviceType,
			meterId: requestMeterId,
		});

	const {
		data: readoutData,
		isLoading,
		isFetchingNextPage,
		fetchNextPage,
	} = useInfiniteQuery({
		queryKey: [
			'readout-data',
			requestToken,
			requestMeterId,
			dateFrom,
			dateTo,
			period,
			effectiveDeviceType,
			param,
		],
		initialPageParam: 0,
		getNextPageParam: (_lastPage, allPages) => allPages.length * 1,
		queryFn: getInfiniteReadout,
		enabled: !isCurrent && !!dateFrom && !!dateTo,
	});

	const infiniteReadoutData =
		readoutData?.pages.reduce<
			(IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout)[]
		>((acc, page) => {
			if (!page.data) return acc;
			return acc.concat(page.data);
		}, []) ?? [];

	const totalElements = readoutData?.pages[0]?.elementsSize ?? 0;
	const hasPrimaryEnergy = readoutData?.pages[0]?.hasPrimaryEnergy ?? false;
	const isMobile = useMediaQuery('(max-width: 48em)');

	return (
		<Box pos="relative">
			<AdminLayoutHeaderPortal>
				<Group justify="space-between">
					<HeaderTitle
						title="Считывание показаний"
						href={`/readout/${meterType}?selectedStructure=${selectedStructure}&searchQueryText=${searchQueryText === null ? '' : searchQueryText}`}
					/>
					<Group wrap="nowrap" w={isMobile ? '100%' : 'auto'}>
						<Button
							fullWidth={isMobile}
							disabled={isPending || (!isCurrent && (!dateFrom || !dateTo))}
							onClick={handleReadoutIntegration}
							leftSection={<IconSettingsAutomation size={ICON_SIZE} />}
						>
							Считать показания
						</Button>
					</Group>
				</Group>
			</AdminLayoutHeaderPortal>

			<LoadingOverlay
				visible={isPending}
				zIndex={10}
				overlayProps={{ radius: 'sm', blur: 2 }}
			/>

			{tokenData?.data && (
				<ReadoutDetail
					queryParams={{
						dateFrom: dateFrom as string,
						dateTo: dateTo as string,
						timeType: period,
						token: token ?? '',
						param: param as string,
					}}
					infiniteReadoutData={infiniteReadoutData}
					fetchNextPage={fetchNextPage}
					totalElements={totalElements}
					isLoading={isLoading}
					isFetchingNextPage={isFetchingNextPage}
					deviceTypesInfo={tokenData.data}
					hasPrimaryEnergy={hasPrimaryEnergy}
				/>
			)}
		</Box>
	);
};
