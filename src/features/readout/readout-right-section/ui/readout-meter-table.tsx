'use client';

import {
	Button,
	Checkbox,
	Group,
	Popover,
	ScrollArea,
	Stack,
	Text,
} from '@mantine/core';
import { IconEye, IconEyeOff, IconFilter } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { DataTableSortStatus } from 'mantine-datatable';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';

import { useParams, useSearchParams } from 'next/navigation';

import { useEffect, useMemo, useState } from 'react';

import { TMeterStatus } from '@/entities/meter-structure/types/structureType';
import {
	type ReadoutSortColumn,
	type ReadoutSortDirection,
	getAllReadoutMeterIds,
	getReadoutMeters,
} from '@/entities/readout/api';
import { IReadoutMeter, SearchField } from '@/entities/readout/types';
import { MeterDetailDrawer } from '@/entities/readout/ui/meter-detail-drawer';

import { PAGE_SIZE, StyledDataTable, TReactFC } from '@/shared';

import { useSelectedMetersStore } from '../../readout-detail/lib/selected-meters-store';
import { useColumns } from '../lib/use-columns.ui';

// UI accessor → API sortColumn (relayStatus в UI = relay в API)
const SORT_ACCESSOR_TO_API: Record<string, ReadoutSortColumn> = {
	serialNumber: 'serialNumber',
	personalAccountNumber: 'personalAccountNumber',
	lastFixDate: 'lastFixDate',
	relayStatus: 'relay',
	isActive: 'isActive',
	substationName: 'substationName',
};
const VALID_API_SORT = Object.values(SORT_ACCESSOR_TO_API).concat(
	'title'
) as ReadoutSortColumn[];
const VALID_DIRECTIONS: ReadoutSortDirection[] = ['asc', 'desc'];

const apiColumnToAccessor = (api: string) =>
	api === 'relay' ? 'relayStatus' : api;

export const ReadoutMeterTable: TReactFC = () => {
	const params = useSearchParams();
	const { meterType } = useParams<{ meterType: string }>();
	const key = `dynamic-${meterType}-columns:v5`;

	const selectedMeterIdFromStructure = params.get('selectedStructure');
	const meterStatus = (params.get('meterStatus') || 'ALL') as TMeterStatus;
	const searchText = params.get('searchText') || '';
	const searchField = (params.get('searchField') ||
		'serialNumber') as SearchField;

	const [queryParams, setQueryParams] = useQueryStates({
		searchQueryText: parseAsString.withDefault(''),
		page: parseAsInteger.withDefault(1),
		recordsPerPage: parseAsInteger.withDefault(PAGE_SIZE),
		sortColumn: parseAsString.withDefault(''),
		sortDirection: parseAsString.withDefault(''),
	});
	const {
		columns,
		rawColumns,
		columnsToggle,
		setColumnsToggle,
		resetColumnsToggle,
	} = useColumns(key, { page: queryParams.page, recordsPerPage: queryParams.recordsPerPage });

	// Сортировка: URL → sortStatus для DataTable
	const sortStatus: DataTableSortStatus<IReadoutMeter> = useMemo(() => {
		const apiCol = VALID_API_SORT.includes(
			queryParams.sortColumn as ReadoutSortColumn
		)
			? (queryParams.sortColumn as ReadoutSortColumn)
			: 'serialNumber';
		const dir = VALID_DIRECTIONS.includes(
			queryParams.sortDirection as ReadoutSortDirection
		)
			? (queryParams.sortDirection as ReadoutSortDirection)
			: 'asc';
		return { columnAccessor: apiColumnToAccessor(apiCol), direction: dir };
	}, [queryParams.sortColumn, queryParams.sortDirection]);

	const setSortStatus = (status: DataTableSortStatus<IReadoutMeter>) => {
		const apiCol = SORT_ACCESSOR_TO_API[status.columnAccessor as string];
		if (apiCol) {
			setQueryParams({
				sortColumn: apiCol,
				sortDirection: status.direction as ReadoutSortDirection,
				page: 1,
			});
		}
	};

	const apiSortColumn = VALID_API_SORT.includes(
		queryParams.sortColumn as ReadoutSortColumn
	)
		? (queryParams.sortColumn as ReadoutSortColumn)
		: undefined;
	const apiSortDirection = VALID_DIRECTIONS.includes(
		queryParams.sortDirection as ReadoutSortDirection
	)
		? (queryParams.sortDirection as ReadoutSortDirection)
		: undefined;

	// ---- ЗАПРОСЫ ----
	const { data, isLoading } = useQuery({
		queryKey: [
			'readout-meters',
			[
				selectedMeterIdFromStructure,
				selectedMeterIdFromStructure ? searchText : queryParams.searchQueryText,
				meterStatus,
				queryParams.page,
				meterType,
				queryParams.recordsPerPage,
				apiSortColumn,
				apiSortDirection,
			],
		],
		queryFn: () =>
			getReadoutMeters({
				meterId: selectedMeterIdFromStructure || '',
				searchText: selectedMeterIdFromStructure
					? searchText
					: queryParams.searchQueryText,
				searchField,
				meterStatus,
				page: queryParams.page,
				recordsPerPage: queryParams.recordsPerPage,
				meterType: meterType || '',
				...(apiSortColumn && apiSortDirection
					? { sortColumn: apiSortColumn, sortDirection: apiSortDirection }
					: {}),
			}),
	});

	const { data: allMeterIds = [] } = useQuery({
		queryKey: ['all-meter-ids', selectedMeterIdFromStructure, meterStatus],
		queryFn: () =>
			getAllReadoutMeterIds({
				meterId: selectedMeterIdFromStructure || '',
				status: meterStatus,
			}),
	});

	// ---- STORE: только IDs ----
	// const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);
	// const { replace, selectMany, remove, clear } = useSelectedMetersStore((s) => ({
	//   replace: s.replace,
	//   selectMany: s.selectMany,
	//   remove: s.remove,
	//   clear: s.clear,
	// }));
	const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);
	const replace = useSelectedMetersStore((s) => s.replace);
	const selectMany = useSelectedMetersStore((s) => s.selectMany);
	const remove = useSelectedMetersStore((s) => s.remove);
	const clear = useSelectedMetersStore((s) => s.clear);

	// ---- ВЫЧИСЛЕНИЯ ДЛЯ UI ----
	const selectedSet = useMemo(
		() => new Set(selectedMeterIds),
		[selectedMeterIds]
	);
	const pageRecords: IReadoutMeter[] = data?.data || [];

	// какие записи текущей страницы отмечены
	const selectedRecordsOnPage = useMemo(
		() => pageRecords.filter((r) => selectedSet.has(r.id)),
		[pageRecords, selectedSet]
	);

	// “выбраны все” (глобально)
	const isAllSelected =
		allMeterIds.length > 0 && selectedMeterIds.length === allMeterIds.length;

	// indeterminate, если есть выбор, но не все
	const isIndeterminate =
		selectedMeterIds.length > 0 && selectedMeterIds.length < allMeterIds.length;

	// для подписи чекбокса: сколько не выбрано
	const unselectedCount = Math.max(
		allMeterIds.length - selectedMeterIds.length,
		0
	);

	// ---- ОБРАБОТЧИКИ ВЫБОРА ----

	// смена выделения на текущей странице (DataTable отдаёт массив объектов)
	const handleSelectedRecordsChange = (newSelectedRecords: IReadoutMeter[]) => {
		// просто заменяем выбор на сумму всех выбранных ID на странице
		const pageSelectedIds = newSelectedRecords.map((r) => r.id);
		// оставим выбор с других страниц нетронутым:
		// 1) удалим из текущего selected все id, которые были на этой странице
		const rest = selectedMeterIds.filter(
			(id) => !pageRecords.some((r) => r.id === id)
		);
		// 2) прибавим актуальный выбор со страницы
		replace([...rest, ...pageSelectedIds]);
	};

	// чекбокс “выбрать все”
	const handleAllRecordsSelectionCheckboxChange = () => {
		if (isAllSelected) {
			clear();
		} else {
			// выбираем сразу все id из API
			replace(allMeterIds);
		}
	};

	// Синхронизация при изменении списка счётчиков
	// Удаляем выбранные ID, которых больше нет в allMeterIds
	useEffect(() => {
		if (selectedMeterIds.length === 0 || allMeterIds.length === 0) return;

		// Проверяем, есть ли выбранные ID, которых нет в текущем списке
		const allMeterIdsSet = new Set(allMeterIds);
		const validSelectedIds = selectedMeterIds.filter((id) =>
			allMeterIdsSet.has(id)
		);

		// Если есть невалидные ID, обновляем выбор
		if (validSelectedIds.length !== selectedMeterIds.length) {
			replace(validSelectedIds);
		}
	}, [allMeterIds, selectedMeterIds, replace]);

	// ---- ДЕТАЛИ ----
	const [openedMeterDetailDrawer, setOpenedMeterDetailDrawer] = useState(false);
	const [selectedMeterId, setSelectedMeterId] = useState<string | null>(null);

	const openMeterDetailDrawer = () => setOpenedMeterDetailDrawer(true);
	const closeMeterDetailDrawer = () => setOpenedMeterDetailDrawer(false);
	// const [queryParams, setQueryParams] = useQueryStates({
	// 	searchQueryText: parseAsString.withDefault(''),
	// });

	// isFiderMeter
	// :
	// false
	// isMainMeter
	// :
	// false

	const toggleable = columnsToggle.filter((c) => c.toggleable);

	const getLabel = (accessor: string) => {
		const col = rawColumns.find((x) => x.accessor === accessor);
		return typeof col?.title === 'string' ? col.title : accessor;
	};

	const setOne = (accessor: string, next: boolean) => {
		setColumnsToggle((prev) =>
			prev.map((c) => (c.accessor === accessor ? { ...c, toggled: next } : c))
		);
	};

	const showAll = () => {
		setColumnsToggle((prev) =>
			prev.map((c) => (c.toggleable ? { ...c, toggled: true } : c))
		);
	};

	const hideAll = () => {
		const newState = columnsToggle.map((c) =>
			c.toggleable ? { ...c, toggled: false } : c
		);

		// Проверка: хотя бы 1 колонка должна быть видна
		const hasVisible = newState.some((c) => c.toggled);

		if (!hasVisible) {
			// Показать первую toggleable колонку
			const firstToggleable = newState.findIndex((c) => c.toggleable);
			if (firstToggleable !== -1) {
				newState[firstToggleable].toggled = true;
			}
		}

		setColumnsToggle(newState);
	};

	const getFilter = () => {
		return (
			<Popover width={320} position="bottom-end" shadow="md" withinPortal>
				<Popover.Target>
					{/* <ActionIcon variant="light" size="lg" aria-label="Колонки">
						<IconColumns size={18} />
					</ActionIcon> */}
					<Button
						variant="light"
						size="xs"
						leftSection={<IconFilter size={16} />}
					>
						Управление колонками
					</Button>
				</Popover.Target>

				<Popover.Dropdown>
					<Stack gap="xs">
						<Group justify="space-between">
							<Text fw={600}>Колонки</Text>
							<Button variant="subtle" size="xs" onClick={resetColumnsToggle}>
								Сбросить
							</Button>
						</Group>

						<Group gap="xs">
							<Button
								leftSection={<IconEye size={16} />}
								variant="light"
								size="xs"
								onClick={showAll}
							>
								Показать все
							</Button>
							<Button
								leftSection={<IconEyeOff size={16} />}
								variant="light"
								size="xs"
								onClick={hideAll}
							>
								Скрыть все
							</Button>
						</Group>

						<ScrollArea h={220} type="auto">
							<Stack gap={6} pr="xs">
								{toggleable.map((c) => (
									<Checkbox
										key={c.accessor}
										checked={c.toggled}
										label={getLabel(c.accessor)}
										onChange={(e) =>
											setOne(c.accessor, e.currentTarget.checked)
										}
									/>
								))}
							</Stack>
						</ScrollArea>
					</Stack>
				</Popover.Dropdown>
			</Popover>
		);
	};

	return (
		<>
			{/* {getFilter()} */}
			<StyledDataTable
				columns={columns}
				records={pageRecords}
				borderRadius="xs"
				style={{
					height: selectedMeterIdFromStructure
						? 'calc(100vh - 270px)'
						: 'calc(100vh - 220px)',
				}}
				totalRecords={data?.elementsSize || 0}
				withBorder
				page={queryParams.page}
				setPage={(p) => setQueryParams({ page: p })}
				noRecordsText="По вашему запросу ничего не найдено"
				onPageChange={(p) => setQueryParams({ page: p })}
				onRecordsPerPageChange={(p: number) =>
					setQueryParams({ recordsPerPage: p, page: 1 })
				}
				recordsPerPage={queryParams.recordsPerPage}
				recordsPerPageOptions={
					data?.elementsSize && data?.elementsSize > PAGE_SIZE
						? [PAGE_SIZE, 50, 100]
						: undefined
				}
				recordsPerPageLabel="Записей на странице"
				paginationText={() => (
					// `Всего: ${data?.elementsSize ?? 0} — Выбрано: ${selectedMeterIds.length}`
					<>
						<Group justify="space-between">
							<Group gap="xs">
								<Text size="xs">Всего: {data?.elementsSize ?? 0}</Text>
								<Text size="xs">Выбрано: {selectedMeterIds.length}</Text>
							</Group>
							{getFilter()}
						</Group>
					</>
				)}
				fetching={isLoading}
				pinLastColumn
				highlightOnHover
				storeColumnsKey={key}
				// теперь контролируем выбранные записи по объектам ТЕКУЩЕЙ СТРАНИЦЫ
				selectedRecords={selectedRecordsOnPage}
				onSelectedRecordsChange={handleSelectedRecordsChange}
				allRecordsSelectionCheckboxProps={{
					indeterminate: isIndeterminate,
					checked: isAllSelected,
					onChange: handleAllRecordsSelectionCheckboxChange,
					title: isAllSelected
						? `Снять выделение со всех (${allMeterIds.length})`
						: `Выбрать все (${allMeterIds.length})`,
				}}
				onRowClick={({ record }) => {
					setSelectedMeterId(record.id);
					openMeterDetailDrawer();
				}}
				sortStatus={sortStatus}
				onSortStatusChange={setSortStatus}
				rowBackgroundColor={(record: IReadoutMeter) => {
					// оба флага true
					if (record?.isMain && record?.isFider) {
						return { light: '#fff6e5', dark: '#3b2f12' }; // оранжеватый
					}
					// только головной
					if (record?.isMain) {
						return { light: '#e8f5ff', dark: '#142230' }; // голубой
					}
					// только фидер
					if (record?.isFider) {
						return { light: '#f0f7f1', dark: '#232b25' }; // зеленоватый
					}
					return undefined; // без изменений
				}}
				rowColor={(record: IReadoutMeter) => {
					// Можно чуть усилить цвет текста для акцентных строк
					if (record?.isMain && record?.isFider) return 'orange.8';
					if (record?.isMain) return 'blue.8';
					if (record?.isFider) return 'green.8';
					return undefined;
				}}
			/>

			<MeterDetailDrawer
				key={selectedMeterId}
				meterId={selectedMeterId || ''}
				opened={openedMeterDetailDrawer}
				onClose={closeMeterDetailDrawer}
			/>
		</>
	);
};
