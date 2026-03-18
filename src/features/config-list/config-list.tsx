import {
	Breadcrumbs,
	Button,
	FileButton,
	Grid,
	Group,
	Space,
	Text,
	Tooltip,
} from '@mantine/core';
import {
	IconDownload,
	IconHelpCircle,
	IconPlus,
	IconUpload,
} from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import FileSaver from 'file-saver';
import {
	parseAsArrayOf,
	parseAsString,
	useQueryState,
	useQueryStates,
} from 'nuqs';

import { useParams } from 'next/navigation';

import { useRef, useState } from 'react';

import {
	addMetersToStructure,
	uploadGroupByExcel,
} from '@/entities/configuration/api/configuration-api';
import { IMeterConfig } from '@/entities/configuration/types/configuration-type';

import {
	SELECTED_METER,
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';

import { DeviceTypeSelect } from './ui/device-type-select';
import { MeterSearch } from './ui/meter-search';
import { MeterTable } from './ui/meter-table';

export const ConfigList: TReactFC = () => {
	const { meterType } = useParams();
	const resetRef = useRef<() => void>(null);

	const queryClient = useQueryClient();

	const [selectedRecords, setSelectedRecords] = useState<IMeterConfig[]>([]);

	const [selectedStructure] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

	const onSetSelectedRecords = (records: IMeterConfig[]) => {
		setSelectedRecords(records);
	};

	const [queryParams, setQueryParams] = useQueryStates({
		selectedStructure: parseAsString.withDefault(''),
		selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
		selectedStructureTitle: parseAsString.withDefault(''),
		selectedStructurePath: parseAsArrayOf(parseAsString).withDefault([]),
	});

	const {
		mutate: uploadGroupByExcelMutation,
		isPending: isUploadGroupByExcelPending,
	} = useMutation({
		mutationKey: ['upload-group-by-excel'],
		mutationFn: uploadGroupByExcel,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'upload-group-by-excel',
				notificationProps: {
					title: 'Успешно',
					message: 'Счетчики загружены',
				},
			});

			queryClient.invalidateQueries({
				queryKey: ['configStructure-edit', meterType],
			});

			window.location.reload();
		},

		onError: (error) => {
			showErrorNotification({
				updateId: 'upload-group-by-excel',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Не удалось загрузить счетчики',
				},
			});
		},
	});

	const { mutate, isPending: isAddMetersPending } = useMutation({
		mutationKey: ['add-meters'],
		mutationFn: addMetersToStructure,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'add-meters',
				notificationProps: {
					title: 'Успешно',
					message: 'Счетчики добавлены',
				},
			});

			queryClient.invalidateQueries({
				queryKey: ['configStructure-edit', meterType],
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'add-meters',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Не удалось добавить счетчики',
				},
			});
		},
	});

	const handleSubmit = async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'add-meters',
				title: 'Добавление',
				message: 'Добавление счетчиков',
			},
		});

		await mutate({
			groupId: selectedStructure,
			childId: selectedRecords.map((record) => record.id),
		});
	};

	const clearFile = () => {
		resetRef.current?.();
	};

	const handleUploadGroupByExcel = async (file: File | null) => {
		if (!file) return;

		showLoadingNotification({
			notificationProps: {
				id: 'upload-group-by-excel',
				title: 'Загрузка',
				message: 'Загрузка счетчиков',
			},
		});

		await uploadGroupByExcelMutation({
			groupId: selectedStructure,
			file,
		});
		clearFile();
	};

	const handleDownloadTemplate = async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'downloadBulkPrefixTemplate',
				title: 'Скачивание шаблона',
			},
		});

		try {
			// Скачиваем реальный файл из public/templates/
			const response = await fetch('/templates/config-group-template.xlsx');
			if (!response.ok) {
				throw new Error('Файл шаблона не найден');
			}
			const blob = await response.blob();
			FileSaver.saveAs(blob, 'Шаблон_префикс.xlsx');
			showSuccessNotification({
				updateId: 'downloadBulkPrefixTemplate',
				notificationProps: {
					message: 'Шаблон успешно скачан',
				},
			});
		} catch (e: any) {
			showErrorNotification({
				updateId: 'downloadBulkPrefixTemplate',
				notificationProps: {
					message: e?.message ?? 'Ошибка при скачивании шаблона',
				},
			});
		}
	};

	return (
		<>
			<Group gap="xs" mb="sm" wrap="nowrap">
				<Text size="md" fw={600}>
					Выбранная группа:
				</Text>
				{queryParams.selectedStructurePath.length > 0 && (
					<Breadcrumbs>
						{queryParams.selectedStructurePath.map(
							(title: string, idx: number) => (
								<Text size="md" fw={600} key={idx}>
									{title}
								</Text>
							)
						)}
					</Breadcrumbs>
				)}
			</Group>
			<Grid>
				<Grid.Col span="auto">
					<DeviceTypeSelect />
				</Grid.Col>
				<Grid.Col span="content">
					<Button
						leftSection={<IconPlus size={18} />}
						onClick={handleSubmit}
						// disabled={!selectedRecords.length && !selectedStructure}
						disabled={!selectedStructure || isAddMetersPending}
						rightSection={
							<Tooltip
								label="Добавить счетчик в выбранную группу"
								multiline
								w={300}
							>
								<IconHelpCircle size={18} />
							</Tooltip>
						}
					>
						Добавить
					</Button>
				</Grid.Col>
				{meterType && (
					<Grid.Col span="content">
						<Button
							color="blue"
							leftSection={<IconDownload size={18} />}
							onClick={handleDownloadTemplate}
							rightSection={
								<Tooltip
									label="Скачать шаблон для массовой загрузки счетчиков в группу"
									multiline
									w={300}
								>
									<IconHelpCircle size={18} />
								</Tooltip>
							}
						>
							Скачать шаблон
						</Button>
					</Grid.Col>
				)}
				{meterType === 'electric' && (
					<Grid.Col span="content">
						<FileButton resetRef={resetRef} onChange={handleUploadGroupByExcel}>
							{(props) => (
								<Button
									color="blue"
									leftSection={<IconUpload size={18} />}
									{...props}
									disabled={!selectedStructure || isUploadGroupByExcelPending}
									rightSection={
										<Tooltip
											label="Массовая загрузка через шаблон: автоматическое разделение на Группы/ТП, головные счетчики, фидеры и подчиненные устройства"
											multiline
											w={300}
										>
											<IconHelpCircle size={18} />
										</Tooltip>
									}
								>
									Загрузить из Excel
								</Button>
							)}
						</FileButton>
					</Grid.Col>
				)}
			</Grid>
			<Space h="md" />
			<MeterSearch />
			<Space h="sm" />
			<MeterTable setSelectedRecordsParent={onSetSelectedRecords} />
		</>
	);
};
