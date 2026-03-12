'use client';

import {
	Combobox,
	InputBase,
	Loader,
	ScrollArea,
	Select,
	useCombobox,
} from '@mantine/core';
import { IconFileDescription } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { useMemo, useState } from 'react';

import { getReports } from '@/entities/report/api/report-api';

import { TReactFC } from '@/shared';
import { REPORT_TYPE } from '@/shared/constants/url-query/report-query';

export const ReportSelect: TReactFC = () => {
	const { meterType } = useParams();

	const [reportType, setReportType] = useQueryState(REPORT_TYPE);
	const [search, setSearch] = useState('');
	const store = useCombobox({
		onDropdownClose: () => {
			store.resetSelectedOption();
			setSearch('');
		},
	});

	const { data, isLoading } = useQuery({
		queryKey: ['static-report-types', meterType],
		queryFn: () => getReports(meterType as string),
		enabled: !!meterType,
	});

	//DAILY_DATA_ARCHIVE_GQ_ALMATY
	//DAILY_ARCHIVE
	//DAILY_DATA_WITH_DATA_OBJECT

	console.log(' reportType = ', reportType);

	// const options =
	// 	data?.map((d) => (
	// 		<Combobox.Option key={d.value} value={d.value}>
	// 			{d.description}
	// 		</Combobox.Option>
	// 	)) ?? [];

	const mockTwoDaysOptions = [
		{
			value: 'DAILY_DATA_ARCHIVE_GQ_ALMATY',
			description: 'Данные за 2 дня',
		},
		{
			value: 'DAILY_DATA_ARCHIVE',
			description: 'Данные за 2 дня',
		},
	];

	const filteredData = useMemo(() => {
		if (!data) return [];
		if (!search.trim()) return data;
		const q = search.trim().toLowerCase();
		return data.filter((d) => d.description.toLowerCase().includes(q));
	}, [data, search]);

	const options = useMemo(() => {
		return filteredData.map((d) => (
			<Combobox.Option key={d.value} value={d.value}>
				{d.description}
			</Combobox.Option>
		));
	}, [filteredData]);

	const handleChange = (value: string | null) => {
		if (value === null) {
			return;
		}

		setReportType(value);
	};

	const handleSelect = (value: string | null) => {
		if (value === null) {
			return;
		}

		setReportType(value);
		store.closeDropdown();
	};

	if (isLoading) {
		return <Loader size="xs" />;
	}

	if (!data) {
		return null;
	}

	return (
		// <Select
		//   variant="filled"
		//   data={data ? data?.map((report) => ({
		//     value: report.value,
		//     label: report.description,
		//   })) : []}
		//   placeholder="Выберите отчет"
		//   nothingFoundMessage="Нет доступных отчетов"
		//   leftSection={
		//     isLoading ? <Loader size="xs" /> : <IconFileDescription size={20} />
		//   }
		//   searchable
		//   value={reportType}
		//   onChange={handleChange}
		// />
		<Combobox store={store} withinPortal={true} onOptionSubmit={handleSelect}>
			<Combobox.Target>
				<InputBase
					pointer
					readOnly
					placeholder="Выберите отчет"
					value={
						data?.find((d) => d.value === reportType)?.description ||
						reportType ||
						''
					}
					onClick={() => store.toggleDropdown()}
					leftSection={isLoading ? <Loader size="xs" /> : undefined}
				/>
			</Combobox.Target>

			<Combobox.Dropdown>
				<Combobox.Search
					value={search}
					onChange={(e) => setSearch(e.currentTarget.value)}
					placeholder="Поиск отчёта..."
				/>

				{/* ВСЕГДА видимый скролл */}
				<ScrollArea
					h={'auto'}
					type="always"
					scrollbarSize={8}
					styles={{
						viewport: {
							overflowY: 'scroll',
							maxHeight: 340,
						},
					}}
				>
					<Combobox.Options>
						{options.length > 0 ? (
							options
						) : (
							<Combobox.Empty>Ничего не найдено</Combobox.Empty>
						)}
					</Combobox.Options>
				</ScrollArea>
			</Combobox.Dropdown>
		</Combobox>
	);
};
