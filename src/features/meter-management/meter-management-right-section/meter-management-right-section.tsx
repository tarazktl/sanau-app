import { Button, Grid } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { openAppModal } from '@/features/modal/open-app-modal';

import {
	createMeter,
	reloadUspdMeterList,
	uploadPersonsExcel,
	type UploadPersonsExcelType,
} from '@/entities/meter-management/api/device-meter-api';

import {
	SELECTED_METER,
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import {
	MODAL_ID_CREATE_METER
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
	const directDeviceTypeCode =
		deviceType === 'uspd-meter' ? 'uspd' : deviceType;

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

	return (
		<>
			<Grid mb="md" align="center">
				<Grid.Col span="auto">
					<MeterSearch />
				</Grid.Col>
				<Grid.Col span="content">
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
				<Grid.Col span="content">
					<Button
						disabled={!deviceType || !selectedStructure || isCreatePending}
						onClick={() => {
							// if (directDeviceTypeCode === 'uspd') {
							// 	openAppModal(MODAL_ID_DIRECT_METER, {
							// 		title: 'Прямое добавление счетчика',
							// 		innerProps: {
							// 			formProps: {
							// 				concentratorId: selectedStructure,
							// 				deviceTypeCode: directDeviceTypeCode,
							// 			},
							// 		},
							// 	});
							// 	return;
							// }
							handleCreateMeter();
						}}
						leftSection={<IconPlus size={18} />}
						loading={isCreatePending}
					>
						Добавить ПУ
					</Button>
				</Grid.Col>
			</Grid>

			<MeterInfoDrawer />
			<MetersTable />
		</>
	);
};
