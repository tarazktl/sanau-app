import {
	Group,
	Menu,
	Text,
	ThemeIcon,
	Tooltip,
	useMantineTheme,
} from '@mantine/core';
import { openConfirmModal } from '@mantine/modals';
import {
	IconDroplet,
	IconFlame,
	IconFolder,
	IconInfoCircle,
	IconPencil,
	IconRecharging,
	IconRefresh,
	IconTemperatureSun,
	IconTrash,
	IconWavesElectricity,
} from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import React from 'react';

import { CreateFolderButton } from '@/features/meter-management/meter-management-left-section/ui/create-folder-button';

import {
	OptionsMenuButton,
	SELECTED_METER,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';

import { synchronizationConcentrator } from '../api/device-meter-api';
import { deleteFolder } from '../api/meter-management-api';
import { useFolderStructureTreeStore } from '../lib/config-structure-tree';
import {
	invalidateTree,
	removeNodeFromTreeCache,
	restoreTree,
	snapshotTree,
} from '../lib/tree-cache';
import {
	CreateFolderType,
	FolderStructure,
	UpdateFolderType,
} from '../types/meter-management-type';

const RenderStructureItem = ({
	node,
	isEditable,
	activeKey,
	openCreateModal,
	openEditModal,
	openFrequencyModal,
}: {
	node: FolderStructure;
	isEditable: boolean;
	activeKey: string | null;
	openCreateModal?: (createNode: CreateFolderType) => void;
	openEditModal?: (updateNode: UpdateFolderType) => void;
	openFrequencyModal?: (id: string) => void;
}) => {
	const {
		openConcentratorInfoDrawer,
		setOpenedConcentratorInfoDrawerId,
	} = useFolderStructureTreeStore();
	const theme = useMantineTheme();
	const queryClient = useQueryClient();
	const { meterType } = useParams();

	const [selectedStructure, setSelectedMeter] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});
	const [deviceType] = useQueryState('deviceType', { defaultValue: '' });

	const { mutate: synchronizationConcentratorMutation } = useMutation({
		mutationKey: ['synchronizationConcentrator'],
		mutationFn: synchronizationConcentrator,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'synchronization-concentrator',
				notificationProps: {
					title: 'Успешно',
					message: 'Синхронизация концентратора',
				},
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'synchronization-concentrator',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Ошибка при синхронизации концентратора',
				},
			});
		},
	});

	const handleSynchronizationConcentrator = async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'synchronization-concentrator',
				title: 'Синхронизация концентратора',
				message: 'Пожалуйста, подождите...',
			},
		});
		await synchronizationConcentratorMutation({
			deviceTypeCode: node.deviceTypeCode,
			folderId: node.id,
		});
	};

	const { children, type } = node;

	const { mutate: deleteFolderMutation } = useMutation({
		mutationKey: ['deleteFolder'],
		mutationFn: deleteFolder,
		onMutate: async (variables) => {
			const dt = deviceType || node.deviceTypeCode;
			await queryClient.cancelQueries({ queryKey: ['rootStructureMeters', dt] });
			await queryClient.cancelQueries({ queryKey: ['folder-children', dt] });
			const snapshot = snapshotTree(queryClient, dt);
			removeNodeFromTreeCache(queryClient, dt, variables.id);
			return { snapshot, dt };
		},
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'delete-folder',
				notificationProps: {
					title: 'Успешно',
					message: 'Папка удалена',
				},
			});
		},
		onError: (error, _variables, context) => {
			if (context) restoreTree(queryClient, context.snapshot);
			showErrorNotification({
				updateId: 'delete-folder',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Ошибка при удалении папки',
				},
			});
		},
		onSettled: (_data, _err, _variables, context) => {
			invalidateTree(queryClient, context?.dt ?? deviceType);
		},
	});

	const openConfirmDeleteModal = () => {
		openConfirmModal({
			title: 'Удалить папку',
			children: 'Вы уверены, что хотите удалить папку?',
			labels: {
				confirm: 'Удалить',
				cancel: 'Отменить',
			},
			onConfirm: handleDeleteFolder,
		});
	};

	const handleDeleteFolder = async () => {
		showLoadingNotification({
			notificationProps: {
				id: 'delete-folder',
				title: 'Удаление папки',
				message: 'Пожалуйста, подождите...',
			},
		});
		await deleteFolderMutation({
			id: node.id,
			deviceTypeCode: node.deviceTypeCode,
		});
	};

	const renderIcon = () => {
		if (node.type === 'folder') {
			return <IconFolder size={18} />;
		}
		if (node.type === 'concentrator') {
			if (meterType === 'electric') {
				return <IconRecharging size={18} />;
			}
			if (meterType === 'water') {
				return <IconDroplet size={18} />;
			}
			if (meterType === 'gas') {
				return <IconFlame size={18} />;
			}
			if (meterType === 'warm') {
				return <IconTemperatureSun size={18} />;
			}
		}
		return null;
	};

	const formatConcentratorLabel = (detail: FolderStructure['detail']) => {
		const ip = detail.ip ?? '';
		const port = detail.port ?? '';
		const title = detail.title ?? '';

		// оба пустые → показываем title
		if (!ip && !port) return title;

		// только IP
		if (ip && !port) return ip;

		// только Port
		if (!ip && port) return port;

		// оба есть
		return `${ip}:${port}`;
	};

	return (
		<Group
			wrap="nowrap"
			px="xs"
			gap={5}
			justify="space-between"
			align="center"
			style={{
				position: 'relative',
				zIndex: 10,
				width: '100%',
				height: '100%',
				cursor: 'pointer',
				borderRadius: 'var(--mantine-radius-xs)',
				backgroundColor:
					activeKey === node.id.toString()
						? theme.colors.blue[1]
						: 'transparent',
			}}
		>
			<Group gap={5} justify="space-between" align="center" wrap="nowrap">
				<ThemeIcon variant="light" color="gray" size="md">
					{/* {node.type === 'folder' ? (
						<IconFolder size={18} />
					) : (
						<IconRecharging size={18} />
					)} */}
					{renderIcon()}
				</ThemeIcon>
				<Tooltip
					// label={
					// 	node.type === 'folder'
					// 		? node.detail.title
					// 		: `${node.detail.ip}:${node.detail.port}`
					// }
					label={
						node.type === 'folder'
							? node.detail.title
							: formatConcentratorLabel(node.detail)
					}
					position="top"
					withArrow
				>
					<Text maw={200} size="sm" truncate style={{ minWidth: 0 }}>
						{/* {node.type === 'folder'
							? node.detail.title
							: `${node.detail.ip}:${node.detail.port}`} */}
						{node.type === 'folder'
							? node.detail.title
							: formatConcentratorLabel(node.detail)}
					</Text>
				</Tooltip>
			</Group>

			<Group
				gap={0}
				style={{
					position: 'absolute',
					right: 0,
					top: 0,
					bottom: 0,
					zIndex: 10000,
					//backgroundColor: 'red',
					//#f3f3f4
				}}
			>
				{node.type === 'folder' && (
					<CreateFolderButton variant="icon" id={node.id} />
				)}
				<OptionsMenuButton
					variant="light"
					menuItems={
						<>
							<Menu.Item
								onClick={() =>
									openEditModal &&
									openEditModal({
										id: node.id,
										title: node.detail.title ?? '',
										type: node.type,
										ip: node.detail.ip ?? '',
										port: node.detail.port ?? '',
										parentId: node.parentId,
										deviceTypeCode: node.deviceTypeCode,
									})
								}
								leftSection={<IconPencil size={14} />}
							>
								Редактировать
							</Menu.Item>
							{type === 'concentrator' && (
								<Menu.Item
									leftSection={<IconRefresh size={14} />}
									onClick={handleSynchronizationConcentrator}
								>
									Обновить список
								</Menu.Item>
							)}
							{type === 'concentrator' && (
								<Menu.Item
									leftSection={<IconInfoCircle size={14} />}
									onClick={() => {
										setOpenedConcentratorInfoDrawerId(node.id);
										openConcentratorInfoDrawer();
									}}
								>
									Информация
								</Menu.Item>
							)}
							{type === 'concentrator' && (
								<Menu.Item
									leftSection={<IconWavesElectricity size={14} />}
									onClick={() => {
										openFrequencyModal && openFrequencyModal(node.id);
									}}
								>
									Обновить частоту
								</Menu.Item>
							)}
							<Menu.Item
								leftSection={<IconTrash size={14} />}
								onClick={openConfirmDeleteModal}
							>
								Удалить
							</Menu.Item>
						</>
					}
				/>
			</Group>
		</Group>
	);
};

export const StructureItem = React.memo(RenderStructureItem);
