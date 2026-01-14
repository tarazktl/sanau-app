'use client';

import { Grid } from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { parseAsInteger, parseAsString, useQueryState } from 'nuqs';

import { useSearchParams } from 'next/navigation';

import { useState } from 'react';

import { getSystemHistory } from '@/entities/device-logs-history/api/devices-logs-history-api';

import { PAGE_SIZE, StyledDataTable, TReactFC } from '@/shared';

import { useDefaultColumns } from '../lib/use-default-columns';

import { TableSearchInput } from './table-search-input';

export const DevicesLogsHistoryTable: TReactFC = () => {
	const columns = useDefaultColumns();
	const params = useSearchParams();

	const [sortBy, setSortBy] = useQueryState(
		'sortBy',
		parseAsString.withDefault('default')
	);
	const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));
	const [serialNumber, setSerialNumber] = useQueryState(
		'serialNumber',
		parseAsString.withDefault('')
	);

	const [searchTextLocal, setSearchTextLocal] = useState(serialNumber);

	const debouncedSearchText = useDebouncedCallback((text: string) => {
		setSerialNumber(text);
		setPage(1);
	}, 1000);

	const onSearchSerialNumberChange = (text: string) => {
		setSearchTextLocal(text);
		debouncedSearchText(text);
	};

	const filters = {
		serialNumber,
		// action: params.get("action") || "",
		// role: params.get("role") || "",
		// from: params.get("from") || "",
		// to: params.get("to") || "",
	};

	const { data: devicesHistory, isLoading } = useQuery({
		queryKey: ['devices-logs-history', { page, sortBy, ...filters }],
		queryFn: () =>
			getSystemHistory({
				page,
				pageSize: PAGE_SIZE,
				sortBy,
				...filters,
			}),
	});

	console.log('devicesHistory', devicesHistory);

	// const onSearchSerialNumberChange = (serialNumber: string) => {
	//   setSerialNumber(serialNumber);
	//   setPage(1);
	// };

	const totalRecords = devicesHistory?.elementsSize || 0;

	const key = 'dynamic-devices-history-columns';

	return (
		<>
			<Grid mb="xs">
				<Grid.Col span="auto">
					<TableSearchInput
						serialNumber={searchTextLocal}
						onSerialNumberChange={onSearchSerialNumberChange}
					/>
				</Grid.Col>
			</Grid>

			<StyledDataTable
				columns={columns}
				records={devicesHistory?.data || []}
				borderRadius="xs"
				withBorder
				fetching={isLoading}
				highlightOnHover
				storeColumnsKey={key}
				page={page}
				setPage={setPage}
				onPageChange={(p) => setPage(p)}
				recordsPerPage={PAGE_SIZE}
				totalRecords={totalRecords}
				paginationText={() =>
					`Всего страниц: ${devicesHistory?.totalPage} - Текущая страница: ${page}`
				}
				style={{
					height: 'calc(100vh - 138px)',
				}}
			/>
		</>
	);
};
