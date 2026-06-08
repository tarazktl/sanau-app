'use client';

import { Group, Loader, Menu, Text, ThemeIcon, Tooltip } from '@mantine/core';
import { openConfirmModal } from '@mantine/modals';
import {
	IconDroplet,
	IconFlame,
	IconFolder,
	IconGripVertical,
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

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { NodeRendererProps } from 'react-arborist';

import { CreateFolderButton } from '@/features/meter-management/meter-management-left-section/ui/create-folder-button';

import {
	OptionsMenuButton,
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
import type {
	CreateFolderType,
	FolderStructure,
	UpdateFolderType,
} from '../types/meter-management-type';

import { Caret } from './IconCaret';

const dragHandleStyle: React.CSSProperties = {
	cursor: 'grab',
	userSelect: 'none',
	padding: '0 2px',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
};

const textContainerStyle: React.CSSProperties = {
	flexGrow: 1,
	minWidth: 0,
};

const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

const DROP_HIGHLIGHT_DELAY = 80;

type RowProps = NodeRendererProps<FolderStructure> & {
	selectedKey?: string | null;
	onAddGroup?: (createNode: CreateFolderType) => void;
	onEditGroup?: (updateNode: UpdateFolderType) => void;
	onFrequencyModal?: (id: string) => void;
	onLoadChildren?: (nodeId: string) => Promise<void>;
	isLoading?: boolean;
	isEditable?: boolean;
};

function formatConcentratorLabel(detail: FolderStructure['detail']) {
	const ip = detail.ip ?? '';
	const port = detail.port ?? '';
	const title = detail.title ?? '';

	if (!ip && !port) return title;
	if (ip && !port) return ip;
	if (!ip && port) return port;
	return `${ip}:${port}`;
}

function RowImpl(props: RowProps) {
	const {
		node,
		style,
		dragHandle,
		selectedKey,
		onAddGroup,
		onEditGroup,
		onFrequencyModal,
		onLoadChildren,
		isLoading = false,
		isEditable = true,
	} = props;

	const s = node.data;
	const nodeId = s.id;
	const isGroup = s.type === 'folder';
	const hasChildren =
		(Array.isArray(s.children) && s.children.length > 0) || s.hasChild;
	const isSelected = selectedKey === nodeId;

	const {
		expandedKeys,
		setExpandedKeys,
		openConcentratorInfoDrawer,
		setOpenedConcentratorInfoDrawerId,
	} = useFolderStructureTreeStore();
	const queryClient = useQueryClient();
	const { meterType } = useParams();
	const [deviceType] = useQueryState('deviceType', { defaultValue: '' });

	const [showDropHighlight, setShowDropHighlight] = useState(false);
	const [isNodeLoading, setIsNodeLoading] = useState(false);
	const dropTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		if (dropTimerRef.current) {
			clearTimeout(dropTimerRef.current);
			dropTimerRef.current = null;
		}

		if (node.willReceiveDrop) {
			dropTimerRef.current = setTimeout(() => {
				setShowDropHighlight(true);
			}, DROP_HIGHLIGHT_DELAY);
		} else {
			setShowDropHighlight(false);
		}

		return () => {
			if (dropTimerRef.current) {
				clearTimeout(dropTimerRef.current);
			}
		};
	}, [node.willReceiveDrop]);

	const rowStyle = useMemo(
		() => ({
			...style,
			display: 'flex' as const,
			alignItems: 'center' as const,
			gap: 4,
			borderRadius: 8,
			backgroundColor: showDropHighlight
				? 'rgba(33,150,243,0.08)'
				: isSelected
					? 'var(--mantine-color-blue-1)'
					: 'transparent',
		}),
		[style, showDropHighlight, isSelected]
	);

	// Авто-раскрытие при drag-hover
	useEffect(() => {
		if (
			!node.isInternal ||
			node.isOpen ||
			!node.willReceiveDrop ||
			!hasChildren
		)
			return;
		const t = setTimeout(() => node.open(), 500);
		return () => clearTimeout(t);
	}, [node, hasChildren]);

	// При раскрытии — догружаем детей в кэш и добавляем nodeId в expandedKeys;
	// при сворачивании — убираем из expandedKeys, чтобы погасить подписку useQueries.
	const handleToggle = async () => {
		if (!node.isOpen) {
			if (hasChildren && onLoadChildren) {
				const childrenLoaded =
					Array.isArray(s.children) && s.children.length > 0;
				if (!childrenLoaded) {
					setIsNodeLoading(true);
					try {
						await onLoadChildren(nodeId);
					} finally {
						setIsNodeLoading(false);
					}
				}
			}
		} else {
			setExpandedKeys(expandedKeys.filter((k) => String(k) !== nodeId));
		}
		node.toggle();
	};

	// Synchronization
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
		onError: (error: any) => {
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
			deviceTypeCode: s.deviceTypeCode,
			folderId: s.id,
		});
	};

	// Delete (с оптимистичным обновлением)
	const { mutate: deleteFolderMutation } = useMutation({
		mutationKey: ['deleteFolder'],
		mutationFn: deleteFolder,
		onMutate: async (variables) => {
			const dt = deviceType || s.deviceTypeCode;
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
				},
			});
		},
		onError: (error: any, _variables, context) => {
			if (context) restoreTree(queryClient, context.snapshot);
			showErrorNotification({
				updateId: 'delete-folder',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Ошибка при удалении ',
				},
			});
		},
		onSettled: (_data, _err, _variables, context) => {
			invalidateTree(queryClient, context?.dt ?? deviceType);
		},
	});

	const deleteTilte = () => {
		switch (s.type) {
			case 'folder':
				return 'Удалить папку';
			case 'concentrator':
				if (s.deviceTypeCode === 'uspd') {
					return 'Удалить УСПД';
				}
				if (s.deviceTypeCode === 'dlms-uspd') {
					return 'Удалить DLMS УСПД';
				}
				return 'Удалить концентратор';
			default:
				return 'Удалить папку';
		}
	};

	const deleteMessage = () => {
		switch (s.type) {
			case 'folder':
				return 'Вы уверены, что хотите удалить папку?';
			case 'concentrator':
				return 'Вы уверены, что хотите удалить концентратор?';
			default:
				return 'Вы уверены, что хотите удалить папку?';
		}
	};

	const openConfirmDeleteModal = () => {
		openConfirmModal({
			title: deleteTilte(),
			children: deleteMessage(),
			labels: {
				confirm: 'Удалить',
				cancel: 'Отменить',
			},

			onConfirm: () => {
				showLoadingNotification({
					notificationProps: {
						id: 'delete-folder',
						title: deleteTilte(),
						message: 'Пожалуйста, подождите...',
					},
				});
				deleteFolderMutation({
					id: s.id,
					deviceTypeCode: s.deviceTypeCode,
				});
			},
		});
	};

	const renderIcon = () => {
		if (s.type === 'folder') {
			return <IconFolder size={18} />;
		}
		if (s.type === 'concentrator') {
			if (meterType === 'electric') return <IconRecharging size={18} />;
			if (meterType === 'water') return <IconDroplet size={18} />;
			if (meterType === 'gas') return <IconFlame size={18} />;
			if (meterType === 'warm') return <IconTemperatureSun size={18} />;
		}
		return null;
	};

	const label =
		s.type === 'folder' ? s.detail.title : formatConcentratorLabel(s.detail);

	return (
		<div style={rowStyle} onClick={(e) => node.handleClick(e)}>
			{isEditable && (
				<span
					ref={dragHandle}
					style={dragHandleStyle}
					onMouseDown={stopPropagation}
					aria-label="Drag"
					title="Перетащить"
				>
					<IconGripVertical size={16} />
				</span>
			)}

			{node.isInternal && isGroup && (
				<>
					{isNodeLoading || isLoading ? (
						<Loader size="xs" />
					) : (
						<Caret
							open={node.isOpen}
							hasChildren={!!hasChildren}
							onToggle={handleToggle}
						/>
					)}
				</>
			)}

			<Group wrap="nowrap" gap={4} style={textContainerStyle} py={3}>
				<ThemeIcon variant="light" color="gray" size="sm">
					{renderIcon()}
				</ThemeIcon>
				<Tooltip label={label} position="top" withArrow>
					<Text size="sm" truncate="end" style={{ minWidth: 0 }}>
						{label}
					</Text>
				</Tooltip>
			</Group>

			{isEditable && (
				<Group
					gap={0}
					wrap="nowrap"
					onClick={stopPropagation}
					onMouseDown={stopPropagation}
				>
					{s.type === 'folder' && (
						<CreateFolderButton variant="icon" id={s.id} />
					)}
					<OptionsMenuButton
						variant="light"
						menuItems={
							<>
								<Menu.Item
									onClick={() =>
										onEditGroup?.({
											id: s.id,
											title: s.detail.title ?? '',
											type: s.type,
											ip: s.detail.ip ?? '',
											port: s.detail.port ?? '',
											parentId: s.parentId,
											deviceTypeCode: s.deviceTypeCode,
										})
									}
									leftSection={<IconPencil size={14} />}
								>
									Редактировать
								</Menu.Item>
								{s.type === 'concentrator' && (
									<Menu.Item
										leftSection={<IconRefresh size={14} />}
										onClick={handleSynchronizationConcentrator}
									>
										Обновить список
									</Menu.Item>
								)}
								{s.type === 'concentrator' && (
									<Menu.Item
										leftSection={<IconInfoCircle size={14} />}
										onClick={() => {
											setOpenedConcentratorInfoDrawerId(s.id);
											openConcentratorInfoDrawer();
										}}
									>
										Информация
									</Menu.Item>
								)}
								{s.type === 'concentrator' && (
									<Menu.Item
										leftSection={<IconWavesElectricity size={14} />}
										onClick={() => onFrequencyModal?.(s.id)}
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
			)}
		</div>
	);
}

function arePropsEqual(prev: RowProps, next: RowProps): boolean {
	return (
		prev.node === next.node &&
		prev.style === next.style &&
		prev.selectedKey === next.selectedKey &&
		prev.isLoading === next.isLoading &&
		prev.isEditable === next.isEditable &&
		prev.node.isOpen === next.node.isOpen &&
		prev.node.willReceiveDrop === next.node.willReceiveDrop &&
		prev.node.data.id === next.node.data.id &&
		prev.node.data.detail === next.node.data.detail &&
		prev.onAddGroup === next.onAddGroup &&
		prev.onEditGroup === next.onEditGroup &&
		prev.onFrequencyModal === next.onFrequencyModal &&
		prev.onLoadChildren === next.onLoadChildren
	);
}

export const FolderTreeRow = memo(RowImpl, arePropsEqual);
