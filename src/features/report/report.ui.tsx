'use client';

import {
	Button,
	Grid,
	Group,
	Paper,
	ScrollAreaAutosize,
	Space,
	Text,
} from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';
import { match } from 'ts-pattern';

import { useParams } from 'next/navigation';

import { useEffect, useMemo } from 'react';

import { useRootStructureMeters } from '@/entities/meter-structure/lib/use-structure-api';
import { useTreeStore } from '@/entities/meter-structure/lib/use-tree-rc-store';
import { RCStructureTree } from '@/entities/meter-structure/structure-tree';
import { StructureTreeSearchBar } from '@/entities/meter-structure/ui/structure-tree-search-bar.ui';
import { DateFilter } from '@/entities/readout/ui';
import {
	downloadReport,
	getConcentrators,
	getReports,
} from '@/entities/report/api/report-api';
import { IReportType } from '@/entities/report/types/report-type';

import {
	TMeterType,
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import {
	REPORT_DATE_FROM,
	REPORT_DATE_TO,
	REPORT_TYPE,
} from '@/shared/constants/url-query/report-query';

import { ReportSelect } from './ui/report-select';
import { ReportTable } from './ui/report-table';
import { SelectedStructuresSummary } from './ui/selected-structures-summary';

export const Report: TReactFC = () => {
	const { meterType } = useParams();

	const { height, width } = useViewportSize();

	const { data: reports, isLoading } = useQuery({
		queryKey: ['reports'],
		queryFn: () => getReports(meterType as string),
		enabled: !!meterType,
	});

	const currentDate = new Date();
	const dateToDefault = new Date(currentDate); // сегодня
	const dateFromDefault = new Date(currentDate);
	dateFromDefault.setMonth(dateFromDefault.getMonth() - 1); // месяц назад

	// Обработка случаев, когда например 31 июня → 31 мая не существует
	if (dateFromDefault.getDate() !== dateToDefault.getDate()) {
		dateFromDefault.setDate(1); // чтобы не было переполнения месяца
	}

	const [reportType] = useQueryState(REPORT_TYPE);
	console.log('report type', reportType);

	// const disabledDates = {
	//   to: new Date(),
	//   from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
	// };

	const [dateFrom] = useQueryState(REPORT_DATE_FROM, {
		defaultValue: dateFromDefault.toISOString(),
	});
	const [dateTo] = useQueryState(REPORT_DATE_TO, {
		defaultValue: dateToDefault.toISOString(),
	});

	const { checkedKeys, setCheckedKeys, checkedNodes } = useTreeStore();

	// Типы отчётов, для которых выбор без каскада (каждый узел отдельно)
	const INDIVIDUAL_SELECT_REPORTS = [
		'DAILY_DATA_FOR_OBJECT',
		'DAILY_DATA_WITH_DATA_OBJECT',
	];

	const selectionMode = reportType && INDIVIDUAL_SELECT_REPORTS.includes(reportType)
		? 'individual' as const
		: 'cascade' as const;

	// Сбрасываем выбор при смене типа отчёта
	useEffect(() => {
		setCheckedKeys([]);
	}, [reportType, setCheckedKeys]);

	const report = useMemo(() => {
		if (!reportType) {
			return null;
		}

		return reports?.find((item) => item.value === reportType);
	}, [reportType, reports]) as IReportType;

	console.log('report = ', reports);

	const { mutate, isPending } = useMutation({
		mutationKey: ['downloadReport'],
		mutationFn: downloadReport,
		onSuccess: (data) => {
			const blob = new Blob([data]);
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `${report.description}.xlsx`;
			a.click();
			showSuccessNotification({
				updateId: 'download-report',
				notificationProps: {
					title: 'Отчет сформирован',
				},
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'download-report',
				notificationProps: {
					title: 'Ошибка при формировании отчета',
					message: error.message ?? 'Не удалось сформировать отчет',
				},
			});
		},
	});

	const handleDownloadReport = () => {
		showLoadingNotification({
			notificationProps: {
				id: 'download-report',
				title: 'Сформирование отчета',
			},
		});

		mutate({
			from: onlyOneDateInput ? undefined : (dateFrom ?? ''),
			to: dateTo,
			meters: checkedKeys.map((key) => key.toString()),
			type: report.type,
			meterType: report.meterType,
			timeType: report.timeType,
			parameter: report.parameter,
			recordId: report.value,
		});
	};

	const { data: concentrators, isLoading: isLoadingConcentrators } = useQuery({
		queryKey: ['report-concentrator'],
		queryFn: () => getConcentrators(),
	});

	const { data: rootData, isLoading: rootLoading } = useRootStructureMeters(
		meterType as TMeterType,
		'ALL',
		'',
		true
	);

	const handleDownloadReportForAll = () => {
		let concentratorsIds: string[] = [];

		if (report?.meterType === 'GPRS') {
			concentratorsIds = concentrators?.map((item) => item.id) ?? [];
		} else {
			concentratorsIds = rootData?.map((item) => item.key) ?? [];
		}

		showLoadingNotification({
			notificationProps: {
				id: 'download-report',
				title: 'Сформирование отчета',
			},
		});

		mutate({
			from: onlyOneDateInput ? undefined : (dateFrom ?? ''),
			to: dateTo,
			meters: concentratorsIds,
			type: report.type,
			meterType: report.meterType,
			timeType: report.timeType,
			parameter: report.parameter,
			recordId: report.value,
		});
	};

	const parsedDateFrom = dateFrom ? new Date(dateFrom) : undefined;
	const parsedDateTo = dateTo ? new Date(dateTo) : undefined;

	//DAILY_DATA_ARCHIVE_GQ_ALMATY
	//DAILY_ARCHIVE
	//DAILY_DATA_WITH_DATA_OBJECT

	const onlyOneDateInput = reportType === 'DAILY_DATA_ARCHIVE';

	return (
		<Paper
			p="md"
			h={'calc(100vh - 160px)'}
			style={{
				overflow: 'hidden',
			}}
		>
			<Grid mb="md" columns={18}>
				<Grid.Col span="auto">
					<ReportSelect />
				</Grid.Col>
				<Grid.Col span="content">
					{!onlyOneDateInput && (
						<DateFilter
							defaultValue={dateFrom ?? dateFromDefault.toISOString()}
							queryKey={REPORT_DATE_FROM}
							label="Дата от"
							//minDate={parsedDateTo ? new Date(new Date(parsedDateTo).setMonth(parsedDateTo.getMonth() - 1)) : undefined}
							maxDate={new Date()}
						/>
					)}
				</Grid.Col>

				<Grid.Col span="content">
					<DateFilter
						defaultValue={dateTo ?? dateToDefault.toISOString()}
						queryKey={REPORT_DATE_TO}
						label={onlyOneDateInput ? 'Дата' : 'Дата до'}
						minDate={
							onlyOneDateInput
								? undefined
								: dateFrom
									? new Date(dateFrom)
									: undefined
						}
						maxDate={new Date()}
					/>
				</Grid.Col>

				<Grid.Col span="content">
					<Button
						disabled={
							checkedKeys.length === 0 || reportType === null || isPending
						}
						onClick={handleDownloadReport}
					>
						Сформировать
					</Button>
				</Grid.Col>
				<Grid.Col span="content">
					<Button
						disabled={reportType === null || isPending}
						onClick={handleDownloadReportForAll}
					>
						Сформировать для всех
					</Button>
				</Grid.Col>
			</Grid>
			<StructureTreeSearchBar />
			<Space h="xs" />
			{/* <SelectedStructuresSummary /> */}
			<Group
				justify="space-between"
				mb="xs"
				px="lg"
				py="xs"
				bg="var(--mantine-color-gray-0)"
			>
				<Text ml="lg" fw={600}>
					Название объекта
				</Text>
				<Text fw={600}>Количество счетчиков</Text>
			</Group>
			{match(report?.meterType)
				.with('GPRS', () => <ReportTable />)
				.otherwise(() => (
					// <ScrollAreaAutosize offsetScrollbars h={"calc(100% - 100px)"}>
					<RCStructureTree
						withMeters={true}
						key={'report-structure-tree'}
						isEditable={false}
						checkable={reportType !== null}
						selectionMode={selectionMode}
						height={height - 370}
					/>
					// </ScrollAreaAutosize>
				))}
		</Paper>
	);
};
