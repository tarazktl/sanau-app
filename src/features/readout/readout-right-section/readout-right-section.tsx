import { Grid, Paper, Space } from '@mantine/core';
import { parseAsString, useQueryStates } from 'nuqs';
import { P, match } from 'ts-pattern';

import { useSearchParams } from 'next/navigation';

import { EmptyPage, TReactFC } from '@/shared';

import { ReadoutFilterList } from './ui/filter-list';
import { ReadoutMeterTable } from './ui/readout-meter-table';
import { TableSearchFilter } from './ui/table-search-filter';
import { TableSearchInput } from './ui/table-search-input';

export const ReadoutRightSection: TReactFC = () => {
	const searchParams = useSearchParams();
	// Параметр может быть null, '', 'null', 'undefined' — нормализуем к null
	const selectedParam = searchParams.get('selectedStructure');
	const selectedMeterId =
		selectedParam &&
		selectedParam !== 'null' &&
		selectedParam !== 'undefined' &&
		selectedParam.trim() !== ''
			? selectedParam
			: null;

	const [queryParams] = useQueryStates({
		searchQueryText: parseAsString.withDefault(''),
	});
	const searchText = (queryParams.searchQueryText ?? '').trim();

	return (
		<Paper p="xs" h="100%" pos="relative">
			{match({ selectedMeterId, searchText })
				// Пустое состояние: НЕ выбран счетчик И пустой поисковый текст
				.with(
					{
						selectedMeterId: P.nullish,
						searchText: '',
					},
					() => (
						<EmptyPage
							title="Выберите счетчик"
							description="Для просмотра показаний счетчика выберите его в дереве структуры"
						/>
					)
				)
				// Во всех остальных случаях показываем правую секцию
				.otherwise(() => (
					<div>
						<ReadoutFilterList />
						{selectedMeterId && (
							<Grid>
								<Grid.Col span="auto">
									<TableSearchInput />
								</Grid.Col>
								<Grid.Col span="content">
									<TableSearchFilter />
								</Grid.Col>
							</Grid>
						)}

						<Space h="md" />

						<ReadoutMeterTable />
					</div>
				))}
		</Paper>
	);
};
