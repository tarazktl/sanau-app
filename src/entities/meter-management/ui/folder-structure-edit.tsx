'use client';

// Стили для tree-container (drag and drop оптимизация)
import '@/entities/configuration/lib/style.css';

import { Center, Loader, Stack } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NodeApi, TreeApi } from 'react-arborist';
import { Tree } from 'react-arborist';

import { openAppModal } from '@/features/modal/open-app-modal';

import {
	SELECTED_METER,
	TReactFC,
	showErrorNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_UPDATE_FREQUENCY } from '@/shared/global-id/modal-id.constants';

import { getFolderStructure, moveFolder } from '../api/meter-management-api';
import { useFolderStructureTreeStore } from '../lib/config-structure-tree';
import { useRootFolderStructureMeters } from '../lib/use-structure-api';
import {
	CreateFolderType,
	FolderStructure,
	UpdateFolderType,
} from '../types/meter-management-type';

import { FolderTreeRow } from './FolderTreeRow';

interface IConfigStructureTreeProps {
	isEditable?: boolean;
	openCreateModal?: (
		createNode: CreateFolderType,
		parentName: string | null
	) => void;
	openEditModal?: (updateNode: UpdateFolderType) => void;
}

export const FolderStructureTree: TReactFC<IConfigStructureTreeProps> = ({
	isEditable = true,
	openCreateModal,
	openEditModal,
}) => {
	const {
		expandedKeys,
		setExpandedKeys,
		setTreeData,
		treeData,
		addChildren,
		moveNode,
	} = useFolderStructureTreeStore();

	const queryClient = useQueryClient();
	const treeRef = useRef<TreeApi<FolderStructure>>(null);

	const [searchQueryText] = useQueryState('searchText', {
		defaultValue: '',
	});
	const [deviceType] = useQueryState('deviceType', {
		defaultValue: '',
	});
	const [selectedStructure, setSelectedMeter] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

	const [loadingNodeId, setLoadingNodeId] = useState<string | null>(null);

	// Загрузка корневых данных
	const { data: rootData, isLoading: rootLoading } =
		useRootFolderStructureMeters({
			searchText: '',
			parentId: null,
			deviceTypeCode: deviceType,
		});

	// Загрузка данных поиска
	const { data: searchData, isLoading: searchLoading } = useQuery({
		queryKey: ['folder-structure-search', deviceType, searchQueryText],
		enabled: !!searchQueryText && !!deviceType,
		queryFn: () =>
			getFolderStructure({
				searchText: searchQueryText,
				deviceTypeCode: deviceType,
			}),
	});

	// Устанавливаем корневые данные
	useEffect(() => {
		if (rootData && !searchQueryText) {
			setTreeData(rootData);
		}
	}, [rootData, searchQueryText, setTreeData]);

	// Данные для отображения
	const displayedTreeData = useMemo(() => {
		if (searchQueryText && Array.isArray(searchData)) {
			return searchData as FolderStructure[];
		}
		return treeData;
	}, [searchQueryText, searchData, treeData]);

	// При поиске раскрываем все узлы
	useEffect(() => {
		if (searchQueryText && displayedTreeData) {
			const collectIds = (nodes: FolderStructure[]): string[] => {
				const ids: string[] = [];
				nodes.forEach((node) => {
					ids.push(node.id);
					if (node.children) {
						ids.push(...collectIds(node.children));
					}
				});
				return ids;
			};
			setExpandedKeys(collectIds(displayedTreeData));
		}
	}, [searchQueryText, displayedTreeData, setExpandedKeys]);

	// Мутация для перемещения
	const { mutate: doMoveFolder } = useMutation({
		mutationFn: moveFolder,
		onSuccess: () => {
			showSuccessNotification({
				notificationProps: {
					title: 'Успешно',
					message: 'Элемент перемещен',
				},
			});
		},
		onError: (error: any) => {
			showErrorNotification({
				notificationProps: {
					title: 'Ошибка',
					message: error?.message ?? 'Не удалось переместить элемент',
				},
			});
			// При ошибке перезагружаем данные
			queryClient.invalidateQueries({
				queryKey: ['folder-structure-root', deviceType],
			});
		},
	});

	// Загрузка детей асинхронно
	const handleLoadChildren = useCallback(
		async (nodeId: string) => {
			if (!deviceType) return;

			setLoadingNodeId(nodeId);
			try {
				const children = await getFolderStructure({
					parentId: nodeId,
					deviceTypeCode: deviceType,
				});
				if (children && children.length > 0) {
					addChildren(nodeId, children);
				}
			} finally {
				setLoadingNodeId(null);
			}
		},
		[deviceType, addChildren]
	);

	// Хелпер для поиска узла в дереве
	const findNodeInTree = useCallback(
		(nodes: FolderStructure[], id: string): FolderStructure | null => {
			for (const node of nodes) {
				if (node.id === id) return node;
				if (node.children) {
					const found = findNodeInTree(node.children, id);
					if (found) return found;
				}
			}
			return null;
		},
		[]
	);

	// Обработчик drop - перемещение только в папки
	const handleMove = useCallback(
		async ({
			dragIds,
			parentId,
		}: {
			dragIds: string[];
			parentId: string | null;
			index: number;
		}) => {
			const movedKey = dragIds[0];

			// Нельзя переместить в себя
			if (movedKey === parentId) return;

			// Если drop в папку - проверяем загружены ли дети
			if (parentId && deviceType) {
				const parentNode = findNodeInTree(treeData, parentId);
				if (parentNode && parentNode.type === 'folder') {
					const childrenLoaded =
						Array.isArray(parentNode.children) &&
						parentNode.children.length > 0;
					// Если дети не загружены и папка может иметь детей - загружаем
					if (!childrenLoaded) {
						setLoadingNodeId(parentId);
						try {
							const children = await getFolderStructure({
								parentId: parentId,
								deviceTypeCode: deviceType,
							});
							if (children && children.length > 0) {
								addChildren(parentId, children);
							}
						} finally {
							setLoadingNodeId(null);
						}
					}
				}
			}

			// Optimistic update
			moveNode(movedKey, parentId);

			// API call
			doMoveFolder({
				id: movedKey,
				parentId: parentId,
			});
		},
		[moveNode, doMoveFolder, deviceType, treeData, findNodeInTree, addChildren]
	);

	// Запрет drop - только в папки
	const disableDrop = useCallback(
		({
			parentNode,
			dragNodes,
		}: {
			parentNode: NodeApi<FolderStructure> | null;
			dragNodes: NodeApi<FolderStructure>[];
		}) => {
			if (!isEditable) return true;

			// Drop в root разрешен
			if (!parentNode || parentNode.isRoot) return false;

			// Нельзя drop в себя
			const isSelf = dragNodes.some((d) => d.id === parentNode.id);
			if (isSelf) return true;

			// Только в папки
			return parentNode.data.type !== 'folder';
		},
		[isEditable]
	);

	// Обработчик выбора узла
	const handleActivate = useCallback(
		(node: NodeApi<FolderStructure>) => {
			// if (node.data.type === 'folder') {
			// }
			setSelectedMeter(node.id);
		},
		[setSelectedMeter]
	);

	// Обработчик добавления группы
	const handleAddGroup = useCallback(
		(createNode: CreateFolderType) => {
			openCreateModal?.(createNode, null);
		},
		[openCreateModal]
	);

	// Обработчик редактирования
	const handleEditGroup = useCallback(
		(updateNode: UpdateFolderType) => {
			openEditModal?.(updateNode);
		},
		[openEditModal]
	);

	// Модалка частоты
	const openFrequencyModal = useCallback((id: string) => {
		openAppModal(MODAL_ID_UPDATE_FREQUENCY, {
			title: 'Обновить частоту',
			innerProps: { id },
		});
	}, []);

	// Рендер строки
	const renderRow = useCallback(
		(props: any) => (
			<FolderTreeRow
				{...props}
				selectedKey={selectedStructure}
				onAddGroup={handleAddGroup}
				onEditGroup={handleEditGroup}
				onFrequencyModal={openFrequencyModal}
				onLoadChildren={handleLoadChildren}
				isLoading={loadingNodeId === props.node.id}
				isEditable={isEditable}
			/>
		),
		[
			selectedStructure,
			handleAddGroup,
			handleEditGroup,
			openFrequencyModal,
			handleLoadChildren,
			loadingNodeId,
			isEditable,
		]
	);

	const { height: viewportHeight } = useViewportSize();
	// Динамическая высота: viewport минус header, tabs, search, button и padding
	const treeHeight = Math.max(300, viewportHeight - 240);

	const isTreeLoading = rootLoading || searchLoading;

	if (isTreeLoading && displayedTreeData.length === 0) {
		return (
			<Center h={'calc(100vh - 220px)'}>
				<Loader size="md" />
			</Center>
		);
	}

	return (
		<Stack gap="xs">
			<div className="tree-container" style={{ position: 'relative' }}>
				{isTreeLoading && (
					<div
						style={{
							position: 'absolute',
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
							backgroundColor: 'rgba(255, 255, 255, 0.6)',
							zIndex: 200,
						}}
					>
						<Loader size="lg" color="gray" />
					</div>
				)}

				<Tree<FolderStructure>
					ref={treeRef as any}
					data={displayedTreeData}
					idAccessor="id"
					childrenAccessor={(node) => {
						// Папки всегда internal (возвращаем массив, даже пустой)
						// Это позволяет drop в пустые папки
						if (node.type === 'folder') {
							return node.children ?? [];
						}
						// Концентраторы - листья
						return null;
					}}
					openByDefault={false}
					height={treeHeight}
					width="100%"
					rowHeight={35}
					indent={18}
					overscanCount={3}
					dndRootElement={typeof document !== 'undefined' ? document : null}
					selection={selectedStructure || undefined}
					onActivate={handleActivate}
					disableDrop={disableDrop}
					disableDrag={!isEditable}
					onMove={isEditable ? handleMove : undefined}
				>
					{renderRow}
				</Tree>
			</div>
		</Stack>
	);
};
