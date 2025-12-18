'use client';

import { useElementSize } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { useMemo } from 'react';

import { getMonitoringList } from '@/entities/monitoring/api/monitoring-api';

import { TReactFC } from '@/shared';

import { convertApiDataToTableFormat } from '../lib/convertApiDataToTableFormat';
import { mapBackendToSmartModel } from '../lib/monitoring-smart-table.mapper';
import { toSmartTableModel } from '../lib/toSmartTableModel';
import { useGetMonitoringColumns } from '../lib/use-get-monitoring-table';

import { MonitoringTable2 } from './monit-table';

export const MonitoringTable: TReactFC = () => {
	const { token } = useParams();
	const { ref, width } = useElementSize();

	const { data, isLoading } = useQuery({
		queryKey: ['monitoring'],
		staleTime: 8 * 60 * 60 * 1000,
		queryFn: () => getMonitoringList(token as string),
		select(data) {
			return data?.map((item) => ({
				key: item.meterId,
				id: item.meterId,
				...item,
			}));
		},
	});

	const columns = useGetMonitoringColumns(data && data[0]);
	const model = useMemo(() => toSmartTableModel(data ?? []), [data]);
	// const sampleData = useMemo(() => generateSampleData(), []);

	const smartModel = useMemo(() => {
		return mapBackendToSmartModel(data ?? [], { daysOrder: 'desc' }); // как на скринах
	}, [data]);

	const currentDate = new Date();
	const previousMonthDate = new Date(
		currentDate.setMonth(currentDate.getMonth() - 1)
	);
	const [dateFrom] = useQueryState('dateFrom', {
		defaultValue: previousMonthDate.toISOString(),
	});
	const [dateTo] = useQueryState('dateTo', {
		defaultValue: new Date().toISOString(),
	});

	console.log(data);

	return (
		<>
			<MonitoringTable2
				meters={convertApiDataToTableFormat(data ?? [])?.meters ?? []}
				dateRange={convertApiDataToTableFormat(data ?? [])?.dateRange ?? null}
			/>
		</>
	);
};
