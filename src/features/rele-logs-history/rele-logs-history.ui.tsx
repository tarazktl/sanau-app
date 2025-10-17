'use client';

import { Grid, Paper, Select, TextInput } from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';

import { useState } from 'react';

import { TReactFC } from '@/shared';

import { RelayLogsHistoryTable } from './ui/rele-logs-history-table';

export const RelayLogsHistory: TReactFC = () => {
	const [queryParams, setQueryParams] = useQueryStates({
		searchText: parseAsString.withDefault(''),
		page: parseAsInteger.withDefault(1),
		action: parseAsString.withDefault('all'),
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

	const [searchText, setSearchText] = useState<string>(
		queryParams.searchText ?? ''
	);

	const debouncedSearch = useDebouncedCallback((value: string) => {
		setQueryParams({ page: 1, searchText: value });
	}, 300);

	// Фильтр по действию. Допустимые значения: active, inactive

	const actionOptions = [
		{ label: 'Все', value: 'all' },
		{ label: 'Запрос на включение', value: 'active' },
		{ label: 'Запрос на отключение', value: 'inactive' },
	];

	return (
		<>
			<Grid columns={24} mb="md">
				<Grid.Col span={10}>
					<TextInput
						placeholder="Поиск по действию"
						value={searchText}
						onChange={(e) => {
							setSearchText(e.currentTarget.value);
							debouncedSearch(e.target.value);
						}}
					/>
				</Grid.Col>
				<Grid.Col span={6}>
					<Select
						placeholder="Выберите статус"
						value={queryParams.action}
						onChange={(value) => onChangeAction(value ?? 'all')}
						data={actionOptions.map((option) => ({
							label: option.label,
							value: option.value,
						}))}
					/>
				</Grid.Col>
			</Grid>
			<RelayLogsHistoryTable
				onChangePage={onChangePage}
				onChangeSearchText={onChangeSearchText}
				onChangeAction={onChangeAction}
				queryParams={queryParams}
			/>
		</>
	);
};
