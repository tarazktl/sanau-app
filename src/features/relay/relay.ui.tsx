'use client';

import { Paper } from '@mantine/core';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';

import { TReactFC } from '@/shared';

import { RelayHistoryTable } from './ui/relay-history-table';

export const Relay: TReactFC = () => {
	const [queryParams, setQueryParams] = useQueryStates({
		searchText: parseAsString.withDefault(''),
		page: parseAsInteger.withDefault(1),
		action: parseAsString,
	});

	const onChangePage = (page: number) => {
		setQueryParams({ page });
	};

	const onChangeSearchText = (searchText: string) => {
		setQueryParams({ page: 1, searchText });
	};

	const onChangeAction = (action: string) => {
		setQueryParams({ page: 1, action });
	};

	return <RelayHistoryTable />;
};
