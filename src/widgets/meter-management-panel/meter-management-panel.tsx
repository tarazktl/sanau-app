'use client';

import { Grid, Group, Paper } from '@mantine/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { parseAsInteger, useQueryState } from 'nuqs';

import { useRef, useState } from 'react';

import { MeterManagementLeftSection } from '@/features/meter-management/meter-management-left-section/meter-management-left-section';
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

	// 	ℹ️ Подсказка
	// 1️⃣ Шаблон предназначен для выгрузки данных контрагентов по выбранному ТП.
	// 2️⃣ В шаблоне необходимо указать:

	// Лицевой счёт (Л/С)

	// ФИО абонента

	// Адрес объекта

	// 3️⃣ Затем нажмите «Импорт данных из Excel», чтобы загрузить заполненный файл в систему.

	return (
		<>
			<AdminLayoutHeaderPortal>
				<Group justify="space-between">
					<HeaderTitle title="Конфигурация системы" />
				</Group>
			</AdminLayoutHeaderPortal>
			<Grid columns={13}>
				<Grid.Col span={4}>
					<Paper p="xs" h="100vh - 200px">
						<MeterManagementLeftSection />
					</Paper>
				</Grid.Col>
				<Grid.Col span={9}>
					<MeterManagementRightSection />
				</Grid.Col>
			</Grid>
		</>
	);
};
