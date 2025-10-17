'use client';

import { useQuery } from '@tanstack/react-query';

import { getRelayLogsHistory } from '@/entities/rele-logs-history/api/rele-logs-history-api';

import { PAGE_SIZE, StyledDataTable, TReactFC } from '@/shared';

import { useDefaultColumns } from '../lib/use-default-columns';

interface RelayLogsHistoryTableProps {
	onChangePage: (page: number) => void;
	onChangeSearchText: (searchText: string) => void;
	onChangeAction: (action: string) => void;
	queryParams: {
		page: number;
		searchText?: string;
		action: string | null;
	};
}

export const RelayLogsHistoryTable: TReactFC<RelayLogsHistoryTableProps> = ({
	onChangePage,
	onChangeSearchText,
	onChangeAction,
	queryParams,
}) => {
	const columns = useDefaultColumns();
	const {
		data: releLogsHistory,
		isLoading,
		isFetching,
	} = useQuery({
		queryKey: ['relay-history-logs', queryParams],
		queryFn: () =>
			getRelayLogsHistory({
				page: queryParams.page - 1,
				pageSize: PAGE_SIZE,
				searchText: queryParams.searchText,
				action:
					queryParams.action === 'all' ? undefined : (queryParams.action ?? ''),
			}),
	});

	const key = 'dynamic-relay-history-columns';

	return (
		<StyledDataTable
			columns={columns}
			records={releLogsHistory?.data ?? []}
			totalRecords={releLogsHistory?.elementsSize ?? 0}
			page={queryParams.page}
			setPage={onChangePage}
			onPageChange={(p) => onChangePage(p)}
			recordsPerPage={PAGE_SIZE}
			fetching={isLoading || isFetching}
			highlightOnHover
			storeColumnsKey={key}
			style={{
				height: 'calc(100vh - 150px)',
			}}
		/>
	);
};
