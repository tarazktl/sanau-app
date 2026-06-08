import { Checkbox, Menu, Text } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { openConfirmModal } from '@mantine/modals';
import {
	IconCircleCheck,
	IconCircleX,
	IconEdit,
	IconInfoCircle,
	IconReplace,
	IconTrash,
	IconXboxX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parseAsInteger, useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { EditDeviceIpModal } from '@/widgets/modals/edit-device-ip-modal/edit-device-ip-modal';
import { ReplaceMeterModal } from '@/widgets/modals/replace-meter-modal/replace-meter-modal';
import { UpdateMeterModal } from '@/widgets/modals/update-meter-modal/update-meter-modal';

import { openAppModal } from '@/features/modal/open-app-modal';

import {
	activateMeter,
	deactivateMeter,
	deleteDirectMeter,
	deleteMeter,
	getMeterTableColumns,
	getMeterTableData,
} from '@/entities/meter-management/api/device-meter-api';

import {
	invalidateTree,
	removeNodeFromTreeCache,
	restoreTree,
	snapshotTree,
} from '@/entities/meter-management/lib/tree-cache';

import {
	OptionsMenuButton,
	PAGE_SIZE,
	SELECTED_METER,
	StyledDataTable,
	TReactFC,
	formatDateWithTime,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_COEF_TRANSFORM } from '@/shared/global-id/modal-id.constants';

import { useMeterStore } from '../lib/meter-store';

export const MetersTable: TReactFC = () => {
	const key = 'meters-table-columns';

	const { meterType } = useParams();

	const {
		openedMeterInfoDrawer,
		openedMeterInfoDrawerId,
		setOpenedMeterInfoDrawer,
		setOpenedMeterInfoDrawerId,
	} = useMeterStore();
	const [deviceType, setDeviceType] = useQueryState('deviceType', {
		defaultValue: '',
	});
	const directDeviceTypeCode =
		deviceType === 'uspd-meter' ? 'uspd' : deviceType;

	const [pageNumber, setPageNumber] = useQueryState(
		'pageNumber',
		parseAsInteger.withDefault(1)
	);

	const [searchValue, setSearchValue] = useQueryState('searchValue', {
		defaultValue: '',
	});

	const [debouncedValue] = useDebouncedValue(searchValue, 300);

	const { data: meterTableColumns } = useQuery({
		queryKey: ['meter-table-columns', deviceType],
		queryFn: () => getMeterTableColumns({ deviceTypeCode: deviceType }),
	});

	const [selectedStructure, setSelectedMeter] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

	const [searchType, setSearchType] = useQueryState('searchType', {
		defaultValue: 'title',
	});

	const queryClient = useQueryClient();

	const {
		data: meterTableData,
		isFetching,
		isLoading,
	} = useQuery({
		queryKey: [
			'meter-table-data',
			deviceType,
			selectedStructure,
			debouncedValue,
			searchType,
			pageNumber,
		],
		queryFn: () =>
			getMeterTableData({
				deviceTypeCode: deviceType,
				folderId: selectedStructure,
				page: pageNumber,
				size: PAGE_SIZE,
				searchText: debouncedValue,
				searchType: searchType,
			}),
		enabled: deviceType.length > 0 && selectedStructure.length > 0,
	});

	console.log('meterTableColumns', meterTableColumns);
	const { mutate: toggleMeterMutation } = useMutation({
		mutationFn: ({ id, active }: { id: string; active: boolean }) =>
			active
				? activateMeter({ id, deviceTypeCode: deviceType })
				: deactivateMeter({ id, deviceTypeCode: deviceType }),
		onSuccess: (data) => {
			console.log(data);
			showSuccessNotification({
				updateId: 'toggle-meter',
				notificationProps: {
					title: 'Статус счетчика изменен',
				},
			});
			queryClient.invalidateQueries({
				queryKey: [
					'meter-table-data',
					deviceType,
					selectedStructure,
					debouncedValue,
					searchType,
					pageNumber,
				],
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'toggle-meter',
				notificationProps: {
					title: 'Ошибка при изменении состояния счетчика',
					message: error.message ?? 'Не удалось изменить состояние счетчика',
				},
			});
		},
	});

	const handleToggleMeter = async (id: string, active: boolean) => {
		showLoadingNotification({
			notificationProps: {
				id: 'toggle-meter',
				title: 'Изменение состояния счетчика',
				message: 'Пожалуйста, подождите...',
			},
		});
		await toggleMeterMutation({ id, active });
	};

	const handleEditDeviceIp = async (id: string, oldIp: string) => {
		openAppModal(EditDeviceIpModal.id, {
			title: 'Изменение IP',
			innerProps: {
				formProps: {
					deviceId: id,
					deviceType: deviceType as 'uspd' | 'alpha' | 'gprs',
					oldIp,
				},
			},
		});
	};

	const { mutate: deleteMeterMutation } = useMutation({
		mutationKey: ['deleteMeter'],
		mutationFn: ({
			id,
			deviceTypeCode,
			isDirect,
		}: {
			id: string;
			deviceTypeCode: string;
			isDirect: boolean;
		}) =>
			isDirect
				? deleteDirectMeter({ id, deviceTypeCode })
				: deleteMeter({ id, deviceTypeCode }),
		onMutate: async (variables) => {
			await queryClient.cancelQueries({
				queryKey: ['rootStructureMeters', deviceType],
			});
			await queryClient.cancelQueries({
				queryKey: ['folder-children', deviceType],
			});
			const snapshot = snapshotTree(queryClient, deviceType);
			removeNodeFromTreeCache(queryClient, deviceType, variables.id);
			return { snapshot };
		},
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'deleteMeter',
				notificationProps: {
					title: 'Счетчик успешно удален',
				},
			});
		},
		onError: (error, _variables, context) => {
			if (context) restoreTree(queryClient, context.snapshot);
			showErrorNotification({
				updateId: 'deleteMeter',
				notificationProps: {
					title: 'Ошибка при удалении счетчика',
					message: error.message ?? 'Не удалось удалить счетчика',
				},
			});
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: [
					'meter-table-data',
					deviceType,
					selectedStructure,
					debouncedValue,
					searchType,
					pageNumber,
				],
			});
			invalidateTree(queryClient, deviceType);
		},
	});

	const handleDeleteMeter = (id: string) => {
		showLoadingNotification({
			notificationProps: {
				id: 'deleteMeter',
				title: 'Удаление счетчика',
				message: 'Удаление счетчика...',
			},
		});
		deleteMeterMutation({
			id,
			deviceTypeCode: directDeviceTypeCode,
			isDirect:
				directDeviceTypeCode === 'uspd' || directDeviceTypeCode === 'dlms-uspd',
		});
	};

	const openConfirmDeleteMeterModal = (id: string) => {
		openConfirmModal({
			title: 'Удалить счетчик',
			children: 'Вы уверены, что хотите удалить счетчик?',
			onConfirm: () => handleDeleteMeter(id),
			labels: {
				cancel: 'Отмена',
				confirm: 'Удалить',
			},
			confirmProps: {
				color: 'red',
			},
		});
	};

	// const filteredColumns =
	// 	meterTableColumns?.filter((column: any) => {
	// 		// Для electric оставляем все колонки
	// 		if (meterType === 'electric') return true;

	// 		// Для water/gas/warm скрываем эти три
	// 		return ![
	// 			'svr',
	// 			'ip',
	// 			'port',
	// 			'phaseMain', // Коэффициент трансформации
	// 			'phaseCoeff1', // КТТ
	// 			'phaseCoeff2', // КТН
	// 		].includes(column.accessor);
	// 	}) ?? [];

	const records = meterTableData?.content ?? [];

	const hasSvr = records.some((i: any) => !!i.svr);
	const hasIp = records.some((i: any) => !!i.ip);
	const hasPort = records.some((i: any) => !!i.port);

	const filteredColumns =
		meterTableColumns?.filter((column: any) => {
			// для электричества показываем всё как есть
			if (meterType === 'electric') return true;

			// № (svr) показываем только если есть хоть одно значение
			if (column.accessor === 'svr') return hasSvr;

			// IP показываем только если есть хоть одно значение
			if (column.accessor === 'ip') return hasIp;

			// Порт показываем только если есть хоть одно значение
			if (column.accessor === 'port') return hasPort;

			// фазные коэффициенты нужны только для electric
			if (
				['phaseMain', 'phaseCoeff1', 'phaseCoeff2'].includes(column.accessor)
			) {
				return false; // для water/gas/warm прячем
			}

			// остальные колонки оставляем
			return true;
		}) ?? [];

	return (
		<StyledDataTable
			storeColumnsKey={key}
			records={meterTableData?.content ?? []}
			columns={[
				...(filteredColumns?.map((column: any) => ({
					title: column.title,
					//   draggable: true,
					//   toggleable: true,
					accessor: column.accessor,
					render: (record: any) => {
						if (
							column.accessor === 'createdAt' ||
							column.accessor === 'lastActivity'
						) {
							return (
								<Text size="xs">
									{record[column.accessor] &&
										formatDateWithTime(record[column.accessor])}
								</Text>
							);
						}
						if (column.accessor === 'active') {
							return (
								<>
									{record[column.accessor] ? (
										<IconCircleCheck color="green" size={18} />
									) : (
										<IconCircleX color="red" size={18} />
									)}
								</>
							);
						}

						if (column.accessor === 'phaseMain') {
							return (
								<>
									<Checkbox
										checked={record.phaseMain || record.isFider ? true : false}
										//label="Активен"
										onChange={() => {
											openAppModal(MODAL_ID_COEF_TRANSFORM, {
												title: 'Коэффициент трансформации',
												innerProps: {
													formProps: {
														id: record.id,
														phaseCoeff1: record.phaseCoeff1,
														phaseCoeff2: record.phaseCoeff2,
														isMain: record.phaseMain,
														isFider: record.isFider,
													},
												},
											});
										}}
									/>
								</>
							);
						}

						return <Text size="xs">{record[column.accessor]}</Text>;
					},
				})) ?? []),
				{
					accessor: 'personalAccountNumber-active',
					title: 'Привязан',
					render: ({ personalAccountNumber }) => {
						return (
							<Text size="xs">
								{personalAccountNumber ? (
									<IconCircleCheck color="green" size={18} />
								) : (
									<IconXboxX color="red" size={18} />
								)}
							</Text>
						);
					},
				},
				{
					accessor: 'actions-menu',
					title: 'Действия',
					render: ({ id, active, ip, serialNumber }) => {
						return (
							<OptionsMenuButton
								menuItems={
									<>
										<Menu.Item
											key="info-meter"
											leftSection={<IconInfoCircle size={18} />}
											onClick={() => {
												setOpenedMeterInfoDrawerId(id);
												setOpenedMeterInfoDrawer(true);
											}}
										>
											Информация
										</Menu.Item>
										<Menu.Item
											key="edit-meter"
											onClick={() => {
												openAppModal(UpdateMeterModal.id, {
													title: 'Редактирование счетчика',
													innerProps: {
														formProps: {
															meterId: id,
														},
													},
												});
											}}
											leftSection={<IconEdit size={18} />}
										>
											Редактировать
										</Menu.Item>
										{deviceType === 'uspd' ||
										deviceType === 'alpha' ||
										deviceType === 'gprs' ? (
											<>
												<Menu.Item
													key="activate-meter"
													leftSection={<IconEdit size={18} />}
													onClick={() => handleEditDeviceIp(id, ip)}
												>
													Редактировать IP
												</Menu.Item>
											</>
										) : null}
										<Menu.Item
											key="replace-meter"
											leftSection={<IconReplace size={18} />}
											onClick={() => {
												openAppModal(ReplaceMeterModal.id, {
													title: 'Замена ПУ',
													innerProps: {
														formProps: {
															meterId: id,
															folderId: selectedStructure,
															deviceTypeCode: directDeviceTypeCode,
															serialNumber,
														},
													},
												});
											}}
										>
											Замена ПУ
										</Menu.Item>
										<Menu.Item
											key="activate-meter"
											disabled={active}
											leftSection={<IconCircleCheck size={18} />}
											onClick={() => handleToggleMeter(id, true)}
										>
											Активировать
										</Menu.Item>

										<Menu.Item
											key="deactivate-meter"
											disabled={!active}
											leftSection={<IconCircleX size={18} />}
											onClick={() => handleToggleMeter(id, false)}
										>
											Деактивировать
										</Menu.Item>
										{
											<Menu.Item
												key="delete-meter"
												leftSection={<IconTrash size={18} />}
												onClick={() => openConfirmDeleteMeterModal(id)}
											>
												Удалить
											</Menu.Item>
										}
									</>
								}
							/>
						);
					},
				},
			]}
			totalRecords={meterTableData?.totalElements}
			recordsPerPage={PAGE_SIZE}
			page={pageNumber}
			noRecordsText={!deviceType ? 'Выберите устройство' : 'Нет данных'}
			style={{
				height: 'calc(100vh - 320px)',
			}}
			withBorder
			setPage={setPageNumber}
			fetching={isFetching || isLoading}
			onPageChange={(page) => {
				setPageNumber(page);
			}}
			//   onRowClick={({ record }) => {
			//     openAppModal(CreateMeterModal.id, {
			//       innerProps: {
			//         formProps: {
			//           meterId: record.id,
			//         },
			//       },
			//     });
			//   }}
		/>
	);
};
