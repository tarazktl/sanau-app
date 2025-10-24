'use client';

import {
	ActionIcon,
	Box,
	Button,
	FileButton,
	Grid,
	Group,
	List,
	Paper,
	Text,
	Title,
	Tooltip,
} from '@mantine/core';
import {
	IconDownload,
	IconInfoCircle,
	IconTableImport,
} from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { parseAsInteger, useQueryState } from 'nuqs';

import { useRef, useState } from 'react';

import { MeterManagementLeftSection } from '@/features/meter-management/meter-management-left-section/meter-management-left-section';
import { downloadExcelTemplate } from '@/features/meter-management/meter-management-right-section/lib/download-template';
import { mapDeviceTypeToImportType } from '@/features/meter-management/meter-management-right-section/lib/import-type-map';
import { MeterManagementRightSection } from '@/features/meter-management/meter-management-right-section/meter-management-right-section';
import { openAppModal } from '@/features/modal/open-app-modal';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import {
	UploadPersonsExcelType,
	uploadPersonsExcel,
} from '@/entities/meter-management/api/device-meter-api';

import {
	HeaderTitle,
	SELECTED_METER,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_IMPORT_REPORT } from '@/shared/global-id/modal-id.constants';

export const MeterManagementPanel: React.FC = () => {
	const [file, setFile] = useState<File | null>(null);
	const resetRef = useRef<() => void>(null);
	const queryClient = useQueryClient();

	const clearFile = () => {
		setFile(null);
		resetRef.current?.();
	};
	// === Импорт Excel (персональные данные)
	const [deviceType] = useQueryState('deviceType', { defaultValue: '' });
	const [selectedStructure] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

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

	const handleUploadPersons = (file: File) => {
		const importType: UploadPersonsExcelType =
			mapDeviceTypeToImportType(deviceType);

		showLoadingNotification({
			notificationProps: {
				id: 'uploadExcelPersons',
				title: 'Импорт',
				message: 'Загружаем файл...',
			},
		});

		uploadExcelMut({
			file,
			type: deviceType as UploadPersonsExcelType,
			folderId: selectedStructure, // gatewayId/parentId — у тебя уже хранится в SELECTED_METER
		});
	};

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

	// 	ℹ️ Подсказка
	// 1️⃣ Шаблон предназначен для выгрузки данных контрагентов по выбранному ТП.
	// 2️⃣ В шаблоне необходимо указать:

	// Лицевой счёт (Л/С)

	// ФИО абонента

	// Адрес объекта

	// 3️⃣ Затем нажмите «Импорт данных из Excel», чтобы загрузить заполненный файл в систему.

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
				<List.Item>1️⃣ Скачайте шаблон.</List.Item>
				<List.Item>
					2️⃣ Заполните его данными контрагентов (укажите лицевой счёт, ФИО
					абонента и адрес объекта).
				</List.Item>
				<List.Item>
					3️⃣ Нажмите «Импорт данных из Excel», чтобы загрузить заполненный файл
					в систему.
				</List.Item>
			</List>
		</div>
	);

	return (
		<>
			<AdminLayoutHeaderPortal>
				<Group justify="space-between">
					<HeaderTitle title="Конфигурация системы" />
					<Group justify="end" gap="xs">
						<Button
							//color='blue'
							variant="light"
							leftSection={<IconDownload size={18} />}
							onClick={handleDownloadTemplate}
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
									leftSection={<IconTableImport size={18} />}
									loading={isUploadPending}
								>
									Импорт данных из Excel
								</Button>
							)}
						</FileButton>
						<Tooltip
							label={hintContent}
							multiline
							w={320}
							withArrow
							openDelay={200}
							withinPortal
						>
							<ActionIcon
								//color="blue"
								size="lg"
								variant="light"
								aria-label="Подсказка по импорту данных из Excel"
								//onClick={openHintModal} // клик откроет модалку — удобно на мобильных
							>
								<IconInfoCircle size={18} />
							</ActionIcon>
						</Tooltip>
					</Group>
				</Group>
			</AdminLayoutHeaderPortal>
			<Grid columns={13}>
				<Grid.Col span={4}>
					<Paper p="xs" h="100vh - 200px">
						<MeterManagementLeftSection />
					</Paper>
				</Grid.Col>
				<Grid.Col span={9}>
					<Paper p="xs" h="100vh - 200px">
						<MeterManagementRightSection />
					</Paper>
				</Grid.Col>
			</Grid>
		</>
	);
};
