'use client';

import '../lib/mainStyle.scss';
import '../lib/style.css';

import { Button, Group, Loader, ScrollAreaAutosize } from '@mantine/core';
import {
	IconCaretDownFilled,
	IconCaretRight,
	IconCaretRightFilled,
	IconGripVertical,
	IconPlus,
	IconPointFilled,
} from '@tabler/icons-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';
import Tree from 'rc-tree';
import { DataNode, EventDataNode, Key } from 'rc-tree/lib/interface';

import React, { useCallback, useEffect, useMemo } from 'react';

import { openAppModal } from '@/features/modal/open-app-modal';

import { SELECTED_METER, TReactFC, useCreateQueryParam } from '@/shared';
import { MODAL_ID_UPDATE_FREQUENCY } from '@/shared/global-id/modal-id.constants';

import { getFolderStructure } from '../api/meter-management-api';
import { useFolderStructureTreeStore } from '../lib/config-structure-tree';
import { useRootFolderStructureMeters } from '../lib/use-structure-api';
import {
	CreateFolderType,
	FolderStructure,
	UpdateFolderType,
} from '../types/meter-management-type';

import { StructureItem } from './folder-structure-item';

interface IConfigStructureTreeProps {
	isEditable?: boolean;
	openCreateModal?: (
		createNode: CreateFolderType,
		parentName: string | null
	) => void;
	openEditModal?: (updateNode: UpdateFolderType) => void;
}

const useGetStructure = ({
	searchText,
	parentId,
	deviceTypeCode,
}: {
	searchText: string;
	parentId: string | null;
	deviceTypeCode: string;
}) => {
	const { addChildren, setTreeData, openConcentratorInfoDrawer } =
		useFolderStructureTreeStore();

	const { refetch, isSuccess, data, isLoading } = useQuery({
		queryKey: ['folder-structure', parentId, deviceTypeCode, searchText],
		enabled: (!!parentId || !!searchText) && !!deviceTypeCode,
		queryFn: () =>
			getFolderStructure({
				searchText: searchText || undefined,
				parentId,
				deviceTypeCode,
			}),
	});

	// useEffect(() => {
	// 	if (searchText && data) {
	// 		setTreeData(data);
	// 	}
	// }, [searchText, data, setTreeData]);

	useEffect(() => {
		if (isSuccess && data && !searchText && parentId) {
			console.log('datas', data);
			addChildren(parentId ?? '', data); // Добавляем детей к выбранному узлу
		}
	}, [isSuccess, data, parentId, searchText]);

	return { isSuccess, isLoading, data, refetch };
};

function collectIds(tree: FolderStructure[]) {
	const ids: string[] = [];

	tree.forEach((node) => {
		ids.push(node.id); // Добавляем текущий ID
		if (node.children) {
			ids.push(...collectIds(node.children)); // Рекурсивно обрабатываем дочерние элементы
		}
	});

	return ids;
}

export const FolderStructureTree: TReactFC<IConfigStructureTreeProps> = ({
	isEditable = false,
	openCreateModal,
	openEditModal,
}) => {
	const { expandedKeys, setExpandedKeys, setTreeData, treeData, addChildren } =
		useFolderStructureTreeStore();
	const [activeKey, setActiveKey] = React.useState<string | null>(null);
	const { setQueryParam } = useCreateQueryParam();
	const queryClient = useQueryClient();
	const [searchQueryText] = useQueryState('searchText', {
		defaultValue: '',
	});
	const [deviceType, setDeviceType] = useQueryState('deviceType', {
		defaultValue: '',
	});

	const [selectedStructure, setSelectedMeter] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

	const { data: rootData, isLoading: rootLoading } =
		useRootFolderStructureMeters({
			searchText: '',
			parentId: null,
			deviceTypeCode: deviceType,
		});

	const {
		isLoading,
		data: searchData,
		refetch,
	} = useGetStructure({
		searchText: searchQueryText,
		parentId: selectedStructure,
		deviceTypeCode: deviceType,
	});

	useEffect(() => {
		if (rootData && searchQueryText.length === 0) {
			setTreeData(rootData); // Устанавливаем данные в store
		}
	}, [rootData, searchQueryText]);

	// 🔹 какие данные реально показываем: поиск или обычное дерево
	const displayedTreeData = useMemo(() => {
		if (searchQueryText && Array.isArray(searchData)) {
			return searchData as FolderStructure[];
		}
		return treeData;
	}, [searchQueryText, searchData, treeData]);

	useEffect(() => {
		if (searchQueryText && displayedTreeData) {
			const ids = collectIds(displayedTreeData);

			setExpandedKeys(ids);
		}
	}, [searchQueryText, displayedTreeData]);

	const handleExpand = (
		keys: Key[],
		info: {
			node: EventDataNode<any>;
			expanded: boolean;
			nativeEvent: MouseEvent;
		}
	) => {
		setSelectedMeter(info.node.key.toString());

		setActiveKey(info.node.key.toString());
		setExpandedKeys(keys);
	};

	const getParentKey = (key: string, tree: any): any => {
		let parentKey;
		for (let i = 0; i < tree.length; i++) {
			const node = tree[i];
			if (node.children) {
				if (node.children.some((item: any) => item.key === key)) {
					parentKey = node.key;
				} else if (getParentKey(key, node.children)) {
					parentKey = getParentKey(key, node.children);
				}
			}
		}
		return parentKey;
	};

	const switcherIcon = (obj: any) => {
		if (!obj.data.isGroup) {
			return <IconPointFilled size={18} />;
		}

		if (obj.loading) {
			return <Loader size="xs" />;
		}

		if (obj.data.isGroup && !obj.data.hasChild) {
			return <IconCaretRight size={18} />;
		}
		if (obj.expanded) {
			return <IconCaretDownFilled size={18} />;
		}
		return <IconCaretRightFilled size={18} />;
	};

	const handleAddGroup = useCallback(
		(createNode: CreateFolderType) => {
			openCreateModal && openCreateModal(createNode, null);
		},
		[openCreateModal]
	);

	const handleEditGroup = useCallback(
		(updateNode: UpdateFolderType) => {
			openEditModal && openEditModal(updateNode);
		},
		[openEditModal]
	);

	const onLoadData = (treeNode: any) => {
		console.log('on load', treeData);

		if (searchQueryText) {
			return Promise.resolve(false);
		}

		if (treeNode.hasChild === false) {
			console.log('no children');
			return Promise.resolve(false);
		}

		return refetch().then(({ data }) => {
			console.log('data', data);
			const children = data as FolderStructure[];
			if (children.length > 0) {
				addChildren(treeNode.key, children);
			}
		});
	};

	const openFrequencyModal = useCallback((id: string) => {
		openAppModal(MODAL_ID_UPDATE_FREQUENCY, {
			title: 'Обновить частоту',
			innerProps: {
				id,
			},
		});
	}, []);

	const treeNodes = useMemo(() => {
		const convertToTreeNodes = (data: FolderStructure[]): DataNode[] =>
			data.map((item) => ({
				isGroup: item.type === 'folder',
				key: item.id,
				hasChild: item.hasChild ? true : false,
				title: (
					<StructureItem
						activeKey={activeKey}
						isEditable={isEditable}
						node={item}
						openCreateModal={handleAddGroup}
						openEditModal={handleEditGroup}
						openFrequencyModal={openFrequencyModal}
					/>
				),
				children: item.children ? convertToTreeNodes(item.children) : undefined,
			}));

		return convertToTreeNodes(displayedTreeData || []);
	}, [
		displayedTreeData,
		isEditable,
		handleAddGroup,
		handleEditGroup,
		openFrequencyModal,
		activeKey,
	]);

	// if (isLoading) {
	//   return (
	//     <Center h={"calc(100vh - 220px)"}>
	//       <Loader size="md" />
	//     </Center>
	//   );
	// }

	const isTreeLoading = rootLoading || isLoading;

	return (
		<div className="draggable-demo" style={{ position: 'relative' }}>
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

			<ScrollAreaAutosize
				h={'calc(100vh - 240px)'}
				scrollbarSize={10}
				scrollHideDelay={0}
				offsetScrollbars
			>
				<Tree
					aria-label="Structure Tree"
					draggable={{
						icon: isEditable ? <IconGripVertical size={18} /> : undefined,
					}}
					expandedKeys={expandedKeys}
					onExpand={handleExpand}
					treeData={treeNodes}
					selectable={false}
					expandAction="click"
					virtual={true}
					itemHeight={35}
					switcherIcon={switcherIcon}
					checkable={false}
					loadData={onLoadData}
				/>
			</ScrollAreaAutosize>

			{isEditable && (
				<Group justify="flex-end" mt="md">
					<Button
						leftSection={<IconPlus size={18} />}
						onClick={() =>
							handleAddGroup({
								parentId: null,
								type: 'folder',
								deviceTypeCode: deviceType,
							})
						}
					>
						Добавить группу
					</Button>
				</Group>
			)}
		</div>
	);
};
