'use client';

import {
	downloadUnpolledMetersExcel,
	getUnpolledMeters,
} from '@/entities/analytics/api/analytic-api';
import type { IUnpolledMeter } from '@/entities/analytics/types/analytic-type';

import {
	Badge,
	Button,
	Group,
	Paper,
	Select,
	Text,
	ThemeIcon,
	Tooltip,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
	IconAlertCircle,
	IconCalendarOff,
	IconFileExcel,
	IconFilter,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import relativeTime from 'dayjs/plugin/relativeTime';
import { motion } from 'framer-motion';
import type { DataTableColumn } from 'mantine-datatable';
import { useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { useState } from 'react';

import { StyledDataTable, TReactFC } from '@/shared';
import {
	GROUP_BY,
	GROUP_ID,
} from '@/shared/constants/url-query/analytic-query';

dayjs.extend(relativeTime);
dayjs.locale('ru');

const PAGE_SIZE = 20;

const periodOptions = [
	{ value: 'day', label: '1 день без данных' },
	{ value: 'week', label: '1 неделя без данных' },
	{ value: 'month', label: '1 месяц без данных' },
];

export const UnpolledMeters: TReactFC = () => {
	const { meterType } = useParams();
	const [page, setPage] = useState(1);
	const [localPeriodType, setLocalPeriodType] = useState('week');

	const isMobile = useMediaQuery('(max-width: 768px)');

	const [groupBy] = useQueryState(GROUP_BY, { defaultValue: 'meter' });
	const [groupId] = useQueryState(GROUP_ID, { defaultValue: 'all' });

	const { data, isLoading, isFetching } = useQuery({
		queryKey: ['unpolledMeters', meterType, localPeriodType, groupId, page],
		queryFn: () =>
			getUnpolledMeters({
				type: meterType as string,
				periodType: localPeriodType,
				...(groupBy === 'group' ? { groupId } : {}),
				page: page - 1, // DataTable uses 1-based, API uses 0-based
				size: PAGE_SIZE,
			}),
		enabled: !!meterType,
	});

	const [isDownloading, setIsDownloading] = useState(false);

	const handleDownloadExcel = async () => {
		setIsDownloading(true);
		try {
			const blob = await downloadUnpolledMetersExcel({
				type: meterType as string,
				periodType: localPeriodType,
				...(groupBy === 'group' ? { groupId } : {}),
			});

			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `unpolled-meters-${meterType}-${localPeriodType}-${dayjs().format('DD-MM-YYYY')}.xlsx`;
			document.body.appendChild(a);
			a.click();
			window.URL.revokeObjectURL(url);
			document.body.removeChild(a);
		} catch (error) {
			console.error('Error downloading Excel:', error);
		} finally {
			setIsDownloading(false);
		}
	};

	// Define columns for DataTable
	const columns: DataTableColumn<IUnpolledMeter>[] = [
		{
			accessor: 'serialNumber',
			title: 'Серийный номер',
			width: 170,
			render: (record) => (
				<Text fw={600} c="blue.7" size="sm">
					{record.serialNumber}
				</Text>
			),
		},
		{
			accessor: 'ip',
			title: 'IP',
			render: (record) => <Text size="sm">{record.ip}</Text>,
		},
		{
			accessor: 'meterType',
			title: 'Тип счетчика',

			render: (record) => (
				<Badge variant="light" color="gray" size="sm">
					{record.meterType}
				</Badge>
			),
		},
		{
			accessor: 'personalAccount',
			title: 'Лицевой счет',

			render: (record) => <Text size="sm">{record.personalAccount}</Text>,
		},
		{
			accessor: 'fullName',
			title: 'ФИО контрагента',

			ellipsis: true,
			render: (record) => (
				<Text size="sm" lineClamp={1}>
					{record.fullName}
				</Text>
			),
		},
		{
			accessor: 'fullAddress',
			title: 'Адрес контрагента',
			ellipsis: true,
			render: (record) => (
				<Tooltip label={record.fullAddress} withArrow>
					<Text size="sm" lineClamp={1}>
						{record.fullAddress}
					</Text>
				</Tooltip>
			),
		},
		{
			accessor: 'noDataPeriod',
			title: 'Период без данных',

			textAlign: 'center',
			render: (record) => (
				<Badge
					variant="light"
					color="red"
					size="md"
					leftSection={<IconAlertCircle size={12} />}
				>
					{record.noDataPeriod}
				</Badge>
			),
		},
	];

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5 }}
		>
			<Paper
				mt={0}
				mb="md"
				p="lg"
				radius="lg"
				withBorder
				style={{
					background:
						'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(249,250,251,0.95) 100%)',
					boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
				}}
			>
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, x: -20 }}
					animate={{ opacity: 1, x: 0 }}
					transition={{ duration: 0.4, delay: 0.1 }}
				>
					<Group justify="space-between" mb="lg">
						<Group gap="sm" wrap="nowrap">
							<ThemeIcon
								variant="gradient"
								gradient={{ from: '#ff6b6b', to: '#ee5a6f' }}
								size={44}
								radius="md"
							>
								<IconAlertCircle size={24} />
							</ThemeIcon>
							<div>
								<Text fw={700} size="lg" c="gray.8">
									Неопрошенные счетчики
								</Text>
								{!isMobile && (
									<Text size="sm" c="dimmed">
										Счетчики без данных за выбранный период
									</Text>
								)}
							</div>
						</Group>

						<Group gap="xs">
							<Select
								data={periodOptions}
								value={localPeriodType}
								onChange={(value) => {
									if (value) {
										setLocalPeriodType(value);
										setPage(1); // Reset to first page
									}
								}}
								w={isMobile ? '100%' : 220}
								leftSection={<IconFilter size={16} />}
								styles={{
									input: {
										borderRadius: 8,
										border: '1.5px solid var(--mantine-color-gray-3)',
									},
								}}
							/>
							<Tooltip label="Скачать Excel">
								<Button
									w={isMobile ? '100%' : 130}
									leftSection={<IconFileExcel size={18} />}
									variant="light"
									color="green"
									onClick={handleDownloadExcel}
									loading={isDownloading}
									radius="md"
								>
									Экспорт
								</Button>
							</Tooltip>
						</Group>
					</Group>
				</motion.div>

				{/* Stats Badge */}
				{data && !isLoading && (
					<motion.div
						initial={{ opacity: 0, scale: 0.9 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.3, delay: 0.2 }}
					>
						<Group mb="md">
							<Badge
								size="lg"
								variant="gradient"
								gradient={{ from: '#ff6b6b', to: '#ee5a6f' }}
								leftSection={<IconCalendarOff size={14} />}
							>
								Всего: {data.elementsSize}{' '}
								{data.elementsSize === 1 ? 'счетчик' : 'счетчиков'}
							</Badge>
						</Group>
					</motion.div>
				)}

				{/* DataTable */}
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.4, delay: 0.3 }}
				>
					<StyledDataTable
						columns={columns}
						records={data?.data || []}
						totalRecords={data?.elementsSize || 0}
						recordsPerPage={PAGE_SIZE}
						page={page}
						onPageChange={setPage}
						fetching={isFetching}
						minHeight={200}
						withTableBorder
						borderRadius="md"
						striped
						highlightOnHover
						noRecordsText="Все счетчики опрашиваются успешно"
						noRecordsIcon={
							<ThemeIcon variant="light" color="green" size={60} radius="xl">
								<IconCalendarOff size={30} />
							</ThemeIcon>
						}
						style={{
							height: 'auto',
							minHeight: 300,
						}}
						styles={{
							header: {
								backgroundColor: 'var(--mantine-color-gray-0)',
								fontWeight: 700,
								fontSize: 13,
								color: 'var(--mantine-color-gray-7)',
								textTransform: 'uppercase',
								letterSpacing: '0.5px',
							},
						}}
					/>
				</motion.div>
			</Paper>
		</motion.div>
	);
};
