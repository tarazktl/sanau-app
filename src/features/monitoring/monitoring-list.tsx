'use client';

import { useQueryState } from 'nuqs';

import { TReactFC } from '@/shared';

import { MonitoringTable } from './ui/monitoring-table';

export const MonitoringList: TReactFC = () => {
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
	return (
		<>
			<MonitoringTable />
		</>
	);
};
