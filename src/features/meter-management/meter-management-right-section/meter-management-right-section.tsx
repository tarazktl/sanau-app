import {
	ActionIcon,
	Button,
	Divider,
	FileButton,
	Grid,
	Group,
	List,
	Paper,
	Stack,
	Text,
	ThemeIcon,
	Tooltip,
} from '@mantine/core';
import {
	IconDeviceDesktopPlus,
	IconDownload,
	IconFileSpreadsheet,
	IconInfoCircle,
	IconPlus,
	IconTableImport,
	IconUsers,
} from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import FileSaver from 'file-saver';
import { parseAsInteger, useQueryState } from 'nuqs';

import { useRef, useState } from 'react';

import { openAppModal } from '@/features/modal/open-app-modal';

import {
	type UploadPersonsExcelType,
	createMeter,
	reloadUspdMeterList,
	uploadPersonsExcel,
} from '@/entities/meter-management/api/device-meter-api';
import { uploadExcelBulkPrefix } from '@/entities/meter-management/api/meter-management-api';

import {
	SELECTED_METER,
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import {
	MODAL_ID_BULK_PREFIX_REPORT,
	MODAL_ID_CREATE_METER,
	MODAL_ID_IMPORT_REPORT,
} from '@/shared/global-id/modal-id.constants';

import { downloadExcelTemplate } from './lib/download-template';
import { mapDeviceTypeToImportType } from './lib/import-type-map';
import { MeterInfoDrawer } from './ui/meter-info-drawer';
import { MeterSearch } from './ui/meter-search';
import { MeterSearchTypeSelect } from './ui/meter-search-type-select';
import { MetersTable } from './ui/meters-table';

export const MeterManagementRightSection: TReactFC = () => {
	const [deviceType] = useQueryState('deviceType', { defaultValue: '' });
	const [selectedStructure] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});
	const [file, setFile] = useState<File | null>(null);
	const resetRef = useRef<() => void>(null);
	const resetBulkPrefixRef = useRef<() => void>(null);
	const queryClient = useQueryClient();

	const [searchValue, setSearchValue] = useQueryState('searchValue', {
		defaultValue: '',
	});
	const [searchType, setSearchType] = useQueryState('searchType', {
		defaultValue: 'title',
	});
	const [pageNumber, setPageNumber] = useQueryState(
		'pageNumber',
		parseAsInteger.withDefault(1)
	);
	const directDeviceTypeCode =
		deviceType === 'uspd-meter' ? 'uspd' : deviceType;

	const clearFile = () => {
		setFile(null);
		resetRef.current?.();
	};

	const clearBulkPrefixFile = () => {
		setFile(null);
		resetBulkPrefixRef.current?.();
	};

	const {
		mutateAsync: reloadUspdMeterListMutation,
		isPending: isReloadUspdMeterListPending,
	} = useMutation({
		mutationKey: ['SyncConcentrator'],
		mutationFn: reloadUspdMeterList,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'reloadUspdMeters',
				notificationProps: { message: 'Список ПУ успешно обновлён' },
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'reloadUspdMeters',
				notificationProps: {
					message: error.message ?? 'Ошибка при обновлении списка ПУ',
				},
			});
		},
	});

	const handleReloadDlmsUspd = () => {
		reloadUspdMeterListMutation({
			ip: deviceType,
			port: selectedStructure,
		});
	};

	// === Создание шаблона ПУ
	const { mutate: createMeterMutation, isPending: isCreatePending } =
		useMutation({
			mutationKey: ['CreateMeter'],
			mutationFn: createMeter,
			onSuccess: (data) => {
				showSuccessNotification({
					updateId: 'create-meter',
					notificationProps: {
						title: 'Успешно',
						message: 'Шаблон счетчика создан',
					},
				});
				openAppModal(MODAL_ID_CREATE_METER, {
					title: 'Создание счетчика',
					innerProps: { formProps: { data } },
				});
			},
			onError: (error: any) => {
				showErrorNotification({
					updateId: 'create-meter',
					notificationProps: {
						title: 'Ошибка',
						message: error?.message ?? 'Не удалось создать шаблон счетчика',
					},
				});
			},
		});

	const handleCreateMeter = async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'create-meter',
				title: 'Создание шаблона счетчика',
				message: 'Пожалуйста, подождите...',
			},
		});
		createMeterMutation({
			deviceTypeCode: deviceType,
			folderId: selectedStructure,
		});
	};

	// === Импорт Excel (персональные данные)
	const { mutateAsync: uploadExcelMut, isPending: isUploadPending } =
		useMutation({
			mutationKey: ['UploadPersonsExcel'],
			mutationFn: uploadPersonsExcel,
			onSuccess: (res) => {
				clearFile();

				showSuccessNotification({
					updateId: 'uploadExcelPersons',
					notificationProps: {
						title:
							res.success !== res.totalCount
								? 'Импорт с частичными ошибками'
								: 'Импорт завершён',
						message: `Загружено ${res.success} из ${res.totalCount}`,
						color: res.success !== res.totalCount ? 'red' : 'green',
					},
				});

				openAppModal(MODAL_ID_IMPORT_REPORT, {
					title: 'Импорт завершён',
					innerProps: { formProps: { response: res } },
				});

				queryClient.invalidateQueries({
					// Точно попадаем в ключ твоей таблицы (без фильтров и страницы — этого достаточно)
					queryKey: [
						'meter-table-data',
						deviceType,
						selectedStructure,
						searchValue,
						searchType,
						pageNumber,
					],
					exact: false,
				});
			},
			onError: (error) => {
				showErrorNotification({
					updateId: 'uploadExcelPersons',
					notificationProps: {
						message: error.message ?? 'Ошибка при загрузке файла',
					},
				});
			},
		});

	const handleUploadPersons = async (file: File) => {
		const importType: UploadPersonsExcelType =
			mapDeviceTypeToImportType(deviceType);
		showLoadingNotification({
			notificationProps: {
				id: 'uploadExcelPersons',
				title: 'Импорт',
				message: 'Загружаем файл...',
			},
		});
		try {
			const res = await uploadExcelMut({
				file,
				type: importType,
				folderId: selectedStructure, // gatewayId/parentId — у тебя уже хранится в SELECTED_METER
			});

			showSuccessNotification({
				updateId: 'uploadExcelPersons',
				notificationProps: {
					title:
						res.success !== res.totalCount
							? 'Импорт с частичными ошибками'
							: 'Импорт завершён',
					message: `Загружено ${res.success} из ${res.totalCount}`,
					color: res.success !== res.totalCount ? 'red' : 'green',
				},
			});

			// если нужен отчёт в модалке — открой свой модал
		} catch (e: any) {
			showErrorNotification({
				updateId: 'uploadExcelPersons',
				notificationProps: {
					message: e?.message ?? 'Ошибка при загрузке файла',
				},
			});
		}
	};

	const {
		mutateAsync: uploadExcelBulkPrefixMut,
		isPending: isUploadBulkPrefixPending,
	} = useMutation({
		mutationKey: ['UploadExcelBulkPrefix'],
		mutationFn: uploadExcelBulkPrefix,
		onSuccess: (data) => {
			const hasErrors = data.error > 0;
			clearBulkPrefixFile();
			showSuccessNotification({
				updateId: 'uploadBulkPrefix',
				notificationProps: {
					title: hasErrors ? 'Импорт с частичными ошибками' : 'Импорт завершён',
					message: `Успешно ${data.success} из ${data.totalCount}`,
					color: hasErrors ? 'red' : 'green',
				},
			});

			openAppModal(MODAL_ID_BULK_PREFIX_REPORT, {
				title: 'Результат присвоения префиксов',
				innerProps: { formProps: { response: data } },
			});

			queryClient.invalidateQueries({
				queryKey: [
					'meter-table-data',
					deviceType,
					selectedStructure,
					searchValue,
					searchType,
					pageNumber,
				],
				exact: false,
			});
		},
		onError: (error: any) => {
			showErrorNotification({
				updateId: 'uploadBulkPrefix',
				notificationProps: {
					message: error?.message ?? 'Ошибка при импорте файла',
				},
			});
		},
	});

	// === Скачать шаблон
	const handleDownloadTemplate = async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'downloadTemplate',
				title: 'Скачивание шаблона',
			},
		});
		try {
			await downloadExcelTemplate();
			showSuccessNotification({ updateId: 'downloadTemplate' });
		} catch (e: any) {
			showErrorNotification({
				updateId: 'downloadTemplate',
				notificationProps: {
					message: e?.message ?? 'Ошибка при скачивании шаблона',
				},
			});
		}
	};

	const handleUploadBulkPrefix = (file: File) => {
		showLoadingNotification({
			notificationProps: {
				id: 'uploadBulkPrefix',
				title: 'Импорт',
				message: 'Загружаем файл...',
			},
		});
		uploadExcelBulkPrefixMut({
			deviceType: deviceType,
			folderId: selectedStructure,
			file,
		});
	};

	const handleDownloadBulkPrefixTemplate = async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'downloadBulkPrefixTemplate',
				title: 'Скачивание шаблона',
			},
		});

		try {
			// Скачиваем реальный файл из public/templates/
			const response = await fetch('/templates/prefix_template.xlsx');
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

	const bulkPrefixHintContent = (
		<div style={{ padding: 10, maxWidth: 340 }}>
			<Text fw={600} mb={8}>
				Массовое присвоение префиксов серийным номерам
			</Text>
			<Text size="sm" c="dimmed" mb={8}>
				Формат Excel-файла (.xlsx):
			</Text>
			<List spacing={4} size="sm">
				<List.Item>
					<Text span fw={500}>
						Лист №1
					</Text>{' '}
					— первая строка (заголовки) игнорируется
				</List.Item>
				<List.Item>
					<Text span fw={500}>
						Колонка A:
					</Text>{' '}
					серийный номер без префикса
				</List.Item>
				<List.Item>
					<Text span fw={500}>
						Колонка B:
					</Text>{' '}
					серийный номер с префиксом
				</List.Item>
			</List>
			<Text size="xs" c="dimmed" mt={8}>
				Пример: 123456 → KZ-123456
			</Text>
		</div>
	);

	const hintContent = (
		<div
			style={{
				padding: 10,
			}}
		>
			<Text fw={600} mb={4}>
				Шаблон предназначен для выгрузки данных контрагентов по выбранному ТП.
			</Text>
			<List spacing={4}>
				<List.Item>Скачайте шаблон.</List.Item>
				<List.Item>
					Заполните его данными контрагентов (укажите лицевой счёт, ФИО абонента
					и адрес объекта).
				</List.Item>
				<List.Item>
					Нажмите «Импорт данных из Excel», чтобы загрузить заполненный файл в
					систему.
				</List.Item>
			</List>
		</div>
	);

	return (
		<>
			<Paper p="sm" mb="xs" radius="md" withBorder>
				<Group gap="lg" wrap="nowrap" align="stretch">
					{/* Секция: Импорт с префиксом */}
					<Stack gap={6} style={{ flex: 1 }}>
						<Group gap="xs">
							<ThemeIcon variant="light" color="violet" size="sm" radius="md">
								<IconFileSpreadsheet size={14} />
							</ThemeIcon>
							<Text size="xs" fw={500} c="dimmed">
								Массовое присвоение префиксов
							</Text>
							<Tooltip
								label={bulkPrefixHintContent}
								multiline
								w={360}
								withArrow
								openDelay={200}
								withinPortal
							>
								<ActionIcon variant="subtle" color="gray" size="xs">
									<IconInfoCircle size={14} />
								</ActionIcon>
							</Tooltip>
						</Group>
						<Group gap="xs">
							<Button
								variant="light"
								color="violet"
								leftSection={<IconDownload size={14} />}
								onClick={handleDownloadBulkPrefixTemplate}
								size="xs"
							>
								Скачать шаблон
							</Button>
							<FileButton
								resetRef={resetBulkPrefixRef}
								onChange={(file) => file && handleUploadBulkPrefix(file)}
								accept=".xlsx,.xls"
								disabled={
									!deviceType || !selectedStructure || isUploadBulkPrefixPending
								}
							>
								{(props) => (
									<Button
										{...props}
										variant="light"
										color="violet"
										disabled={
											!deviceType ||
											!selectedStructure ||
											isUploadBulkPrefixPending
										}
										leftSection={<IconTableImport size={14} />}
										loading={isUploadBulkPrefixPending}
										size="xs"
									>
										Загрузить данные
									</Button>
								)}
							</FileButton>
						</Group>
					</Stack>

					<Divider orientation="vertical" />

					{/* Секция: Контрагенты */}
					<Stack gap={6} style={{ flex: 1 }}>
						<Group gap="xs">
							<ThemeIcon variant="light" color="teal" size="sm" radius="md">
								<IconUsers size={14} />
							</ThemeIcon>
							<Text size="xs" fw={500} c="dimmed">
								Массовая загрузка контрагентов
							</Text>
							<Tooltip
								label={hintContent}
								multiline
								w={320}
								withArrow
								openDelay={200}
								withinPortal
							>
								<ActionIcon variant="subtle" color="gray" size="xs">
									<IconInfoCircle size={14} />
								</ActionIcon>
							</Tooltip>
						</Group>
						<Group gap="xs">
							<Button
								variant="light"
								color="teal"
								leftSection={<IconDownload size={14} />}
								onClick={handleDownloadTemplate}
								size="xs"
							>
								Скачать шаблон
							</Button>
							<FileButton
								resetRef={resetRef}
								onChange={(file) => file && handleUploadPersons(file)}
								accept=".xlsx,.xls"
							>
								{(props) => (
									<Button
										disabled={
											!deviceType || !selectedStructure || isUploadPending
										}
										{...props}
										variant="light"
										color="teal"
										leftSection={<IconTableImport size={14} />}
										loading={isUploadPending}
										size="xs"
									>
										Загрузить данные
									</Button>
								)}
							</FileButton>
						</Group>
					</Stack>

					<Divider orientation="vertical" />

					{/* Секция: Добавить ПУ */}
					<Stack gap={6}>
						<Group gap="xs">
							<ThemeIcon variant="light" color="blue" size="sm" radius="md">
								<IconDeviceDesktopPlus size={14} />
							</ThemeIcon>
							<Text size="xs" fw={500} c="dimmed">
								Прибор учёта
							</Text>
						</Group>
						<Button
							color="blue"
							variant="light"
							disabled={!deviceType || !selectedStructure || isCreatePending}
							onClick={handleCreateMeter}
							leftSection={<IconPlus size={14} />}
							loading={isCreatePending}
							size="xs"
						>
							Добавить ПУ
						</Button>
					</Stack>
				</Group>
			</Paper>

			<MeterInfoDrawer />

			<Paper p="md" radius="md">
				<Grid mb="xs" align="center">
					<Grid.Col span="auto">
						<MeterSearch />
					</Grid.Col>
					<Grid.Col span={2}>
						<MeterSearchTypeSelect />
					</Grid.Col>

					{/* ⬇️ Новые кнопки */}
					{/* <Grid.Col span="content">
					<FileButton
						onChange={(file) => file && handleUploadPersons(file)}
						accept=".xlsx,.xls"
						disabled={!deviceType || !selectedStructure || isUploadPending}
					>
						{(props) => (
							<Button
								{...props}
								leftSection={<IconTableImport size={18} />}
								loading={isUploadPending}
							>
								Импорт данных из Excel
							</Button>
						)}
					</FileButton>
				</Grid.Col>
				<Grid.Col span="content">
					<Button onClick={handleDownloadTemplate}>Скачать шаблон</Button>
				</Grid.Col> */}

					{/* «Добавить ПУ» */}
				</Grid>
				<MetersTable />
			</Paper>
		</>
	);
};
