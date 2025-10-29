'use client';

import './lib/mainStyle.scss';

import { Center, Loader } from '@mantine/core';
import {
	IconBoltFilled,
	IconCaretDownFilled,
	IconCaretRight,
	IconCaretRightFilled,
} from '@tabler/icons-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { parseAsArrayOf, parseAsString, useQueryStates } from 'nuqs';
import Tree from 'rc-tree';
import { EventDataNode, Key } from 'rc-tree/lib/interface';

import { useParams } from 'next/navigation';

import React, { useEffect } from 'react';

import { TMeterType } from '@/shared';
import { useServiceProbe } from '@/shared/hooks/useServiceProbe';

import {
	getStructureChildren,
	getStructureMetersBySearch,
} from './api/structure-api';
import { useRootStructureMeters } from './lib/use-structure-api';
import { useTreeStore } from './lib/use-tree-rc-store';
import { IStructure, TMeterStatus } from './types/structureType';
import { StructureTreeItem } from './ui/structure-tree-item';

const useChildrenQuery = (
	meterStructureId: string,
	meterStatus: TMeterStatus,
	withMeters: boolean
) => {
	const {
		refetch,
		data: childrenData,
		isLoading: childrenLoading,
	} = useQuery({
		queryKey: ['children-structure', meterStructureId, meterStatus, withMeters],

		enabled: !!meterStructureId,
		//retry: 0, // не повторять запрос при ошибке

		queryFn: () =>
			getStructureChildren({
				meterStructureId,
				status: meterStatus,
				withMeters: withMeters,
			}),
	});
	return { refetch, data: childrenData, isLoading: childrenLoading };
};

const buildTreeFromFlat = (nodes: IStructure[]): IStructure[] => {
	const nodeMap = new Map<string, IStructure & { children: IStructure[] }>();
	const roots: (IStructure & { children: IStructure[] })[] = [];

	for (const node of nodes) {
		nodeMap.set(node.key, { ...node, children: [] });
	}

	for (const node of nodes) {
		const mappedNode = nodeMap.get(node.key)!;
		if (node.parentKey) {
			const parent = nodeMap.get(node.parentKey);
			if (parent) {
				parent.children.push(mappedNode);
			} else {
				roots.push(mappedNode);
			}
		} else {
			roots.push(mappedNode);
		}
	}
	return roots;
};

const useGetStructureBySearch = ({
	search,
	status,
	type,
	field,
	withMeters = true,
}: {
	search: string;
	status: TMeterStatus;
	type: TMeterType;
	field: 'personalAccountNumber' | 'title' | 'fio';
	withMeters?: boolean;
}) => {
	const {
		refetch,
		isLoading,
		data: searchData,
	} = useQuery({
		queryKey: ['structure-by-search', search, status, type, field],
		queryFn: () =>
			getStructureMetersBySearch({
				search,
				status,
				type,
				field,
				groupIds: [],
				withMeters: withMeters,
			}),
		enabled: !!search && search.length >= 4,
		select: (data) => buildTreeFromFlat(data),
	});
	return { refetch, isLoading, data: searchData };
};

export const RCStructureTree = ({
	isEditable,
	checkable = false,
	defaultCheckedKeys,
	withMeters = true,
	height = 200,
}: {
	isEditable: boolean;
	checkable?: boolean;
	defaultCheckedKeys?: string[];
	withMeters?: boolean;
	height?: number;
}) => {
	// Все хуки должны вызываться всегда в одном и том же порядке
	const {
		expandedKeys,
		setExpandedKeys,
		checkedKeys,
		setCheckedKeys,
		treeData,
		setTreeData,
	} = useTreeStore();
	const { meterType } = useParams();
	const [activeKey, setActiveKey] = React.useState<string | null>(null);
	const [loadedKeys, setLoadedKeys] = React.useState<string[]>([]);

	const queryClient = useQueryClient(); // Только один вызов!

	const [queryParams, setQueryParams] = useQueryStates({
		selectedStructure: parseAsString.withDefault(''),
		selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
		meterStatus: parseAsString.withDefault('ALL'),
		searchQueryText: parseAsString.withDefault(''),
		searchQueryField: parseAsString.withDefault('title'),
	});
	const isSearching = queryParams.searchQueryText.length > 0;

	const { data: rootData, isLoading: rootLoading } = useRootStructureMeters(
		meterType as TMeterType,
		queryParams.meterStatus as TMeterStatus,
		queryParams.searchQueryText,
		withMeters
	);

	const { data: searchData, isLoading: searchLoading } =
		useGetStructureBySearch({
			search: queryParams.searchQueryText,
			status: queryParams.meterStatus as TMeterStatus,
			type: meterType as TMeterType,
			field: queryParams.searchQueryField as
				| 'personalAccountNumber'
				| 'title'
				| 'fio',
			withMeters: withMeters,
		});

	const {
		refetch: refetchChildren,
		isLoading: childrenLoading,
		data: childrenData,
	} = useChildrenQuery(
		activeKey as string,
		queryParams.meterStatus as TMeterStatus,
		withMeters
	);

	// Выбираем, какое дерево отображать
	const displayTree =
		queryParams.searchQueryText.length > 0 && searchData
			? searchData
			: rootData || [];

	const handleExpand = (
		keys: Key[],
		info: {
			node: EventDataNode<any>;
			expanded: boolean;
			nativeEvent: MouseEvent;
		}
	) => {
		setExpandedKeys(keys);
	};

	const switcherIcon = (obj: any) => {
		const isGroup =
			obj.data.icon === 'map' ||
			obj.data.icon === 'feeder' ||
			obj.data.icon === 'substation';

		console.log('obj', obj);

		// isFider: null;
		// isMain: null;
		const hasChildren = obj.data.hasChild;
		if (
			(obj.loading && obj.data.key === activeKey && obj.data.hasChild) ||
			(childrenLoading && obj.data.key === activeKey)
		) {
			return <Loader size="xs" />;
		}
		if (obj.expanded && obj.data.hasChild) {
			return <IconCaretDownFilled size={18} />;
		}

		if (isGroup && hasChildren) {
			return <IconCaretRightFilled size={18} />;
		}
		if (!isGroup) {
			return <IconBoltFilled size={14} />;
		}
		return <IconCaretRight size={18} />;
	};

	// const convertToTreeNodes = React.useCallback(
	// 	(data: IStructure[]): IStructure[] => {
	// 		return data.map((item) => {
	// 			const isParent = !!item.children?.length || item.hasChild;
	// 			return {
	// 				...item,
	// 				// запретить чекбокс у родителей
	// 				disableCheckbox: isParent || item.icon === 'map',
	// 				title: (
	// 					<StructureTreeItem
	// 						node={item}
	// 						search={queryParams.searchQueryText}
	// 					/>
	// 				),
	// 				children: item.children
	// 					? convertToTreeNodes(item.children)
	// 					: undefined,
	// 			};
	// 		});
	// 	},
	// 	[queryParams.searchQueryText]
	// );
	const convertToTreeNodes = React.useCallback(
		(data: IStructure[]): IStructure[] =>
			data.map((item) => {
				// УБРАТЬ жёсткий запрет для родителей:
				// const isParent = !!item.children?.length || item.hasChild;
				return {
					...item,
					// Если надо, можно оставить запрет только для спец-узлов:
					// disableCheckbox: item.icon === 'map',
					title: (
						<StructureTreeItem
							node={item}
							search={queryParams.searchQueryText}
						/>
					),
					children: item.children
						? convertToTreeNodes(item.children)
						: undefined,
				};
			}),
		[queryParams.searchQueryText]
	);

	const mergeUniqueChildren = (
		existing: IStructure[] = [],
		incoming: IStructure[]
	): IStructure[] => {
		const map = new Map<string, IStructure>();
		existing.forEach((child) => map.set(child.key.toString(), child));
		incoming.forEach((child) => {
			if (!map.has(child.key.toString())) {
				map.set(child.key.toString(), child);
			}
		});
		return Array.from(map.values());
	};

	const onLoadData = async (treeNode: EventDataNode<IStructure>) => {
		console.log('treeNode', treeNode);
		if (!treeNode.hasChild) {
			return Promise.resolve(false);
		}

		if (treeNode.children && treeNode.children.length > 0) {
			return Promise.resolve(true);
		}

		if (loadedKeys.includes(treeNode.key.toString())) {
			return Promise.resolve(true);
		}

		if (!activeKey) {
			return Promise.resolve(false);
		}

		const result = await refetchChildren();
		const children = result.data as IStructure[];
		if (children.length > 0) {
			const parentKey = treeNode.key.toString();
			queryClient.setQueryData(
				[
					'rootStructureMeters',
					meterType as TMeterType,
					queryParams.meterStatus,
					withMeters,
				],
				(oldData: IStructure[] | undefined) => {
					if (!oldData) return oldData;
					const updateTree = (nodes: IStructure[]): IStructure[] =>
						nodes.map((node) => {
							if (
								node.key.toString() === parentKey &&
								children[0]?.parentKey === parentKey
							) {
								return {
									...node,
									children: mergeUniqueChildren(node.children, children),
								};
							}
							if (node.children) {
								return { ...node, children: updateTree(node.children) };
							}
							return node;
						});
					return updateTree(oldData);
				}
			);
		}
		return Promise.resolve(true);
	};

	useEffect(() => {
		if (childrenData && childrenData.length > 0) {
			const parentKey = childrenData[0]?.parentKey;
			queryClient.setQueryData(
				[
					'rootStructureMeters',
					meterType as TMeterType,
					queryParams.meterStatus,
					withMeters,
				],
				(oldData: IStructure[] | undefined) => {
					if (!oldData) return oldData;
					const updateTree = (nodes: IStructure[]): IStructure[] =>
						nodes.map((node) => {
							if (
								node.key.toString() === parentKey &&
								childrenData[0]?.parentKey === parentKey
							) {
								return {
									...node,
									children: mergeUniqueChildren(node.children, childrenData),
								};
							}
							if (node.children) {
								return { ...node, children: updateTree(node.children) };
							}
							return node;
						});
					return updateTree(oldData);
				}
			);
		}
	}, [childrenData]);

	// Устанавливаем expandedKeys после поиска, чтобы развернуть найденные узлы
	React.useEffect(() => {
		if (queryParams.searchQueryText.length > 0 && searchData) {
			const extractKeys = (nodes: IStructure[]): string[] =>
				nodes.reduce((acc, node) => {
					acc.push(node.key.toString());
					if (node.children) {
						acc = acc.concat(extractKeys(node.children));
					}
					return acc;
				}, [] as string[]);
			const keysToExpand = extractKeys(searchData);
			setExpandedKeys(keysToExpand);
		}
	}, [queryParams.searchQueryText, searchData, setExpandedKeys]);

	if (rootLoading || searchLoading) {
		return (
			<Center h={'calc(100vh - 400px)'}>
				<Loader size="md" />
			</Center>
		);
	}

	const leafOnly = (keys: Key[], nodes: IStructure[]): string[] => {
		const set = new Set(keys.map(String));

		const collectLeaves = (arr: IStructure[], acc: string[]) => {
			for (const n of arr) {
				const k = String(n.key);
				const isLeaf = !(n.children?.length || n.hasChild);
				if (set.has(k) && isLeaf) acc.push(k);
				if (n.children?.length) collectLeaves(n.children, acc);
			}
			return acc;
		};

		return collectLeaves(displayTree, []);
	};

	const fieldNames = { children: 'children', title: 'title', key: 'key' };

	// useEffect(() => {
	// 	if (defaultCheckedKeys?.length) {
	// 		setCheckedKeys(defaultCheckedKeys.map(String));
	// 	}
	// 	// eslint-disable-next-line react-hooks/exhaustive-deps
	// }, []);

	return (
		<Tree
			fieldNames={fieldNames}
			aria-label="Structure Tree"
			expandedKeys={expandedKeys}
			onExpand={handleExpand}
			treeData={convertToTreeNodes(displayTree)}
			selectable={true}
			draggable={isEditable}
			expandAction="click"
			height={height}
			itemHeight={35}
			switcherIcon={switcherIcon}
			onSelect={(selectedKeys, info) => {
				setQueryParams({ selectedStructure: info.node.key.toString() });
				setActiveKey(info.node.key.toString());
			}}
			checkable={checkable}
			checkedKeys={checkedKeys}
			//loadData={onLoadData}
			onLoad={(loadedKeys, info) => {
				setLoadedKeys(loadedKeys.map((key) => key.toString()));
				console.log('loadedKeys', loadedKeys);
			}}
			checkStrictly={true}
			loadedKeys={[]}
			//defaultCheckedKeys={defaultCheckedKeys}
			// onCheck={(checked, info) => {
			// 	if (Array.isArray(checked)) {
			// 		setCheckedKeys(checked);
			// 	} else {
			// 		setCheckedKeys(checked.checked);
			// 	}
			// }}
			// onCheck={(checkedArg) => {
			// 	const raw = Array.isArray(checkedArg) ? checkedArg : checkedArg.checked;
			// 	setCheckedKeys(leafOnly(raw, displayTree));
			// }}
			onCheck={(checkedArg) => {
				// В strict-режиме rc-tree возвращает объект { checked, halfChecked }
				const next = Array.isArray(checkedArg)
					? checkedArg
					: checkedArg.checked;
				setCheckedKeys(next.map(String)); // ничего не «листо-фильтруем»
			}}
		/>
	);
};
