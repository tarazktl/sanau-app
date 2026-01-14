'use client';

import { Grid } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { parseAsInteger, parseAsString, useQueryState } from 'nuqs';

import { useSearchParams } from 'next/navigation';

import { getUsersHistory } from '@/entities/users-logs-history/api/users-logs-history-api';

import { PAGE_SIZE, StyledDataTable, TReactFC } from '@/shared';

import { useDefaultColumns } from '../lib/use-default-columns';

import { TableSearchInput } from './table-search-input';

export const UsersLogsHistoryTable: TReactFC = () => {
	const columns = useDefaultColumns();
	const params = useSearchParams();

	const [sortBy, setSortBy] = useQueryState(
		'sortBy',
		parseAsString.withDefault('default')
	);
	const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));
	const [fullName, setFullName] = useQueryState(
		'fullName',
		parseAsString.withDefault('')
	);

	const filters = {
		fullName,
		// action: params.get("action") || "",
		// role: params.get("role") || "",
		// from: params.get("from") || "",
		// to: params.get("to") || "",
	};

	// const [page, setPage] = useState(pageFromQuery ? Number(pageFromQuery) : 1);

	const { data: usersHistory, isLoading } = useQuery({
		queryKey: ['users-logs-history', { page, sortBy, ...filters }],
		queryFn: () =>
			getUsersHistory({
				page,
				pageSize: PAGE_SIZE,
				sortBy,
				...filters,
			}),
	});

	const totalRecords = usersHistory?.elementsSize || 0;

	const key = 'dynamic-users-history-columns';

	return (
		<>
			<Grid mb="xs">
				<Grid.Col span="auto">
					{' '}
					<TableSearchInput
						fullName={fullName}
						onFullNameChange={setFullName}
					/>
				</Grid.Col>
			</Grid>
			<StyledDataTable
				columns={columns}
				records={usersHistory?.data || []}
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
					`Всего страниц: ${usersHistory?.totalPage} - Текущая страница: ${page}`
				}
				style={{
					height: 'calc(100vh - 138px)',
				}}
			/>
		</>
	);
};
