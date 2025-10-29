'use client';

import { IconColumnRemove, IconColumns3 } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useContextMenu } from 'mantine-contextmenu';
import { parseAsString, useQueryStates } from 'nuqs';

import { useParams, useRouter, useSearchParams } from 'next/navigation';

import { useEffect, useMemo, useState } from 'react';

import { TMeterStatus } from '@/entities/meter-structure/types/structureType';
import {
	getAllReadoutMeterIds,
	getReadoutMeters,
} from '@/entities/readout/api';
import { IReadoutMeter, SearchField } from '@/entities/readout/types';
import { MeterDetailDrawer } from '@/entities/readout/ui/meter-detail-drawer';

import { PAGE_SIZE, StyledDataTable, TReactFC } from '@/shared';

import { useSelectedMetersStore } from '../../readout-detail/lib/selected-meters-store';
import { useColumns } from '../lib/use-columns.ui';

export const ReadoutMeterTable: TReactFC = () => {
	const { showContextMenu } = useContextMenu();
	const { push } = useRouter();
	const params = useSearchParams();
	const { meterType } = useParams<{ meterType: string }>();
	const SCHEMA_VERSION = 'v2';
	const key = `dynamic-${meterType}-columns:${SCHEMA_VERSION}`;

	const selectedMeterIdFromStructure = params.get('selectedStructure');
	const meterStatus = (params.get('meterStatus') || 'ALL') as TMeterStatus;

	const searchText = params.get('searchText') || '';
	const searchField = (params.get('searchField') ||
		'serialNumber') as SearchField;
	const pageFromQuery = Number(params.get('page') || 1);
	const [queryParams, setQueryParams] = useQueryStates({
		searchQueryText: parseAsString.withDefault(''),
	});
	const { columns, resetColumnsOrder, resetColumnsToggle } = useColumns(key);

	const [page, setPage] = useState(pageFromQuery);

	// ---- ЗАПРОСЫ ----
	const { data, isLoading } = useQuery({
		queryKey: [
			'readout-meters',
			[
				selectedMeterIdFromStructure,
				selectedMeterIdFromStructure ? searchText : queryParams.searchQueryText,
				meterStatus,
				page,
				meterType,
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
				page,
				meterType: meterType || '',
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

	// если мы на “выбраны все”, а allMeterIds обновились — синхронизируем
	useEffect(() => {
		if (
			isAllSelected &&
			allMeterIds.length &&
			selectedMeterIds.length !== allMeterIds.length
		) {
			replace(allMeterIds);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [allMeterIds]);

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
	return (
		<>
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
				page={page}
				setPage={setPage}
				onPageChange={(p) => setPage(p)}
				recordsPerPage={PAGE_SIZE}
				paginationText={() =>
					`Всего: ${data?.elementsSize ?? 0} — Выбрано: ${selectedMeterIds.length}`
				}
				fetching={isLoading}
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
						? `Снять выделение (${unselectedCount})`
						: `Выбрать все (${unselectedCount})`,
				}}
				onRowClick={({ record }) => {
					setSelectedMeterId(record.id);
					openMeterDetailDrawer();
				}}
				rowBackgroundColor={(record: IReadoutMeter) => {
					console.log(record);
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
					console.log('record	', record);
					// Можно чуть усилить цвет текста для акцентных строк
					if (record?.isMain && record?.isFider) return 'orange.8';
					if (record?.isMain) return 'blue.8';
					if (record?.isFider) return 'green.8';
					return undefined;
				}}
				onRowContextMenu={({ event }) =>
					showContextMenu([
						{
							key: 'reset-toggled-columns',
							title: 'Сбросить отображаемые колонки',
							style: {
								padding: '8px 12px',
								borderBottom: '1px solid var(--mantine-color-pastelBlack-0)',
							},
							icon: <IconColumnRemove size={16} />,
							onClick: resetColumnsToggle,
						},
						{
							style: { padding: '8px 12px' },
							key: 'reset-columns-order',
							title: 'Сбросить порядок колонок',
							icon: <IconColumns3 size={16} />,
							onClick: resetColumnsOrder,
						},
					])(event)
				}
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
