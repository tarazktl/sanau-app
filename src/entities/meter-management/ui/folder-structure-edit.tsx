'use client';

// Стили для tree-container (drag and drop оптимизация)
import '@/entities/configuration/lib/style.css';

import { Center, Loader, Stack } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import {
	useMutation,
	useQueries,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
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
	const { expandedKeys, setExpandedKeys } = useFolderStructureTreeStore();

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

	// Корень дерева
	const { data: rootData, isLoading: rootLoading } = useQuery({
		queryKey: ['rootStructureMeters', deviceType],
		queryFn: () => getFolderStructure({ deviceTypeCode: deviceType }),
		enabled: !!deviceType && !searchQueryText,
	});

	// Полное дерево по поиску (сервер возвращает уже развёрнутую структуру)
	const { data: searchData, isLoading: searchLoading } = useQuery({
		queryKey: ['folder-structure-search', deviceType, searchQueryText],
		enabled: !!searchQueryText && !!deviceType,
		queryFn: () =>
			getFolderStructure({
				searchText: searchQueryText,
				deviceTypeCode: deviceType,
			}),
	});

	// Дети для каждого раскрытого узла — кэшируются React Query.
	// В поисковом режиме не подписываемся (дерево приходит целиком из searchData).
	const expandedKeysList = useMemo(
		() =>
			!searchQueryText && deviceType
				? expandedKeys.map((k) => String(k))
				: [],
		[expandedKeys, searchQueryText, deviceType]
	);

	const childrenQueries = useQueries({
		queries: expandedKeysList.map((parentId) => ({
			queryKey: ['folder-children', deviceType, parentId],
			queryFn: () =>
				getFolderStructure({ parentId, deviceTypeCode: deviceType }),
			enabled: !!deviceType,
		})),
	});

	const childrenMap = useMemo(() => {
		const m = new Map<string, FolderStructure[]>();
		expandedKeysList.forEach((parentId, i) => {
			const data = childrenQueries[i]?.data;
			if (Array.isArray(data)) m.set(parentId, data);
		});
		return m;
	}, [expandedKeysList, childrenQueries]);

	// Сборка дерева: корень + рекурсивная подстановка детей из кэша
	const treeData = useMemo<FolderStructure[]>(() => {
		if (searchQueryText && Array.isArray(searchData)) {
			return searchData as FolderStructure[];
		}
		if (!rootData) return [];
		const apply = (nodes: FolderStructure[]): FolderStructure[] =>
			nodes.map((node) => {
				const cached = childrenMap.get(node.id);
				if (cached) {
					return { ...node, children: apply(cached) };
				}
				return node;
			});
		return apply(rootData);
	}, [searchQueryText, searchData, rootData, childrenMap]);

	// В режиме поиска раскрываем все ноды визуально (expandedKeys управляет UI-состоянием)
	useEffect(() => {
		if (searchQueryText && Array.isArray(searchData)) {
			const collectIds = (nodes: FolderStructure[]): string[] => {
				const ids: string[] = [];
				nodes.forEach((node) => {
					ids.push(node.id);
					if (node.children) ids.push(...collectIds(node.children));
				});
				return ids;
			};
			setExpandedKeys(collectIds(searchData as FolderStructure[]));
		}
	}, [searchQueryText, searchData, setExpandedKeys]);

	// Мутация перемещения. На успех инвалидируем родителей (старого и нового) — кэш сам перетянет актуальное состояние.
	const { mutate: doMoveFolder } = useMutation({
		mutationFn: moveFolder,
		onSuccess: () => {
			showSuccessNotification({
				notificationProps: {
					title: 'Успешно',
					message: 'Элемент перемещен',
				},
			});
			queryClient.invalidateQueries({
				queryKey: ['rootStructureMeters', deviceType],
			});
			queryClient.invalidateQueries({
				queryKey: ['folder-children', deviceType],
			});
		},
		onError: (error: any) => {
			showErrorNotification({
				notificationProps: {
					title: 'Ошибка',
					message: error?.message ?? 'Не удалось переместить элемент',
				},
			});
			queryClient.invalidateQueries({
				queryKey: ['rootStructureMeters', deviceType],
			});
			queryClient.invalidateQueries({
				queryKey: ['folder-children', deviceType],
			});
		},
	});

	// Предзагрузка детей перед раскрытием узла (вызывается из FolderTreeRow)
	const handleLoadChildren = useCallback(
		async (nodeId: string) => {
			if (!deviceType) return;

			setLoadingNodeId(nodeId);
			try {
				await queryClient.fetchQuery({
					queryKey: ['folder-children', deviceType, nodeId],
					queryFn: () =>
						getFolderStructure({ parentId: nodeId, deviceTypeCode: deviceType }),
				});
				if (!expandedKeys.includes(nodeId)) {
					setExpandedKeys([...expandedKeys, nodeId]);
				}
			} finally {
				setLoadingNodeId(null);
			}
		},
		[deviceType, queryClient, expandedKeys, setExpandedKeys]
	);

	// Поиск узла в собранном дереве (для проверки до drop)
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
			if (movedKey === parentId) return;

			if (parentId && deviceType) {
				const parentNode = findNodeInTree(treeData, parentId);
				if (parentNode && parentNode.type === 'folder') {
					const childrenLoaded =
						Array.isArray(parentNode.children) &&
						parentNode.children.length > 0;
					if (!childrenLoaded) {
						setLoadingNodeId(parentId);
						try {
							await queryClient.fetchQuery({
								queryKey: ['folder-children', deviceType, parentId],
								queryFn: () =>
									getFolderStructure({
										parentId,
										deviceTypeCode: deviceType,
									}),
							});
							if (!expandedKeys.includes(parentId)) {
								setExpandedKeys([...expandedKeys, parentId]);
							}
						} finally {
							setLoadingNodeId(null);
						}
					}
				}
			}

			doMoveFolder({
				id: movedKey,
				parentId: parentId,
			});
		},
		[
			doMoveFolder,
			deviceType,
			treeData,
			findNodeInTree,
			queryClient,
			expandedKeys,
			setExpandedKeys,
		]
	);

	const disableDrop = useCallback(
		({
			parentNode,
			dragNodes,
		}: {
			parentNode: NodeApi<FolderStructure> | null;
			dragNodes: NodeApi<FolderStructure>[];
		}) => {
			if (!isEditable) return true;
			if (!parentNode || parentNode.isRoot) return false;
			const isSelf = dragNodes.some((d) => d.id === parentNode.id);
			if (isSelf) return true;
			return parentNode.data.type !== 'folder';
		},
		[isEditable]
	);

	const handleActivate = useCallback(
		(node: NodeApi<FolderStructure>) => {
			setSelectedMeter(node.id);
		},
		[setSelectedMeter]
	);

	const handleAddGroup = useCallback(
		(createNode: CreateFolderType) => {
			openCreateModal?.(createNode, null);
		},
		[openCreateModal]
	);

	const handleEditGroup = useCallback(
		(updateNode: UpdateFolderType) => {
			openEditModal?.(updateNode);
		},
		[openEditModal]
	);

	const openFrequencyModal = useCallback((id: string) => {
		openAppModal(MODAL_ID_UPDATE_FREQUENCY, {
			title: 'Обновить частоту',
			innerProps: { id },
		});
	}, []);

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
	const treeHeight = Math.max(300, viewportHeight - 240);

	const isTreeLoading = rootLoading || searchLoading;

	if (isTreeLoading && treeData.length === 0) {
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
					data={treeData}
					idAccessor="id"
					childrenAccessor={(node) => {
						if (node.type === 'folder') {
							return node.children ?? [];
						}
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
