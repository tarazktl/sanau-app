'use client';

import './lib/mainStyle.scss';

import { Center, Loader } from '@mantine/core';
import {
	IconBoltFilled,
	IconCaretDownFilled,
	IconCaretRight,
	IconCaretRightFilled,
	IconDroplet,
	IconFlame,
	IconTemperatureSun,
} from '@tabler/icons-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
	parseAsArrayOf,
	parseAsInteger,
	parseAsString,
	useQueryStates,
} from 'nuqs';
import Tree from 'rc-tree';
import { EventDataNode, Key } from 'rc-tree/lib/interface';

import { useParams } from 'next/navigation';

import React, { useEffect } from 'react';

import { useSelectedMetersStore } from '@/features/readout/readout-detail/lib/selected-meters-store';

import { PAGE_SIZE, TMeterType } from '@/shared';

import {
	getStructureChildren,
	getStructureMetersBySearch,
} from './api/structure-api';
import { useRootStructureMeters } from './lib/use-structure-api';
import { useTreeStore } from './lib/use-tree-rc-store';
import { IStructure, TMeterStatus } from './types/structureType';
import { StructureTreeItem } from './ui/structure-tree-item';

// const useChildrenQuery = (
// 	meterStructureId: string,
// 	meterStatus: TMeterStatus,
// 	withMeters: boolean
// ) => {
// 	const {
// 		refetch,
// 		data: childrenData,
// 		isLoading: childrenLoading,
// 	} = useQuery({
// 		queryKey: ['children-structure', meterStructureId, meterStatus, withMeters],

// 		enabled: !!meterStructureId,
// 		//retry: 0, // не повторять запрос при ошибке

// 		queryFn: () =>
// 			getStructureChildren({
// 				meterStructureId,
// 				status: meterStatus,
// 				withMeters: withMeters,
// 			}),
// 		staleTime: 5 * 60 * 1000, // 5 мин актуальные
// 		gcTime: 30 * 60 * 1000, // 30 мин храним в кэше (v5)
// 		// keepPreviousData: true, // если нужно сгладить мигание
// 	});
// 	return { refetch, data: childrenData, isLoading: childrenLoading };
// };

const useChildrenQuery = (
	meterStructureId: string | null,
	meterStatus: TMeterStatus,
	withMeters: boolean,
	hasChild: boolean
) => {
	const {
		refetch,
		data: childrenData,
		isLoading: childrenLoading,
	} = useQuery({
		queryKey: ['children-structure', meterStructureId, meterStatus, withMeters],
		// если нет id или hasChild = false — вообще не дергаем запрос
		enabled: !!meterStructureId && hasChild,
		queryFn: () =>
			getStructureChildren({
				meterStructureId: meterStructureId as string,
				status: meterStatus,
				withMeters: withMeters,
			}),
		staleTime: 5 * 60 * 1000,
		gcTime: 30 * 60 * 1000,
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
// 1) Хелперы рядом с компонентом (выше RCStructureTree)
const findNodeByKey = (nodes: IStructure[], key: string): IStructure | null => {
	for (const n of nodes) {
		if (String(n.key) === key) return n;
		if (n.children?.length) {
			const found = findNodeByKey(n.children, key);
			if (found) return found;
		}
	}
	return null;
};
const flattenKeys = (nodes: IStructure[] = []): string[] =>
	nodes.reduce<string[]>((acc, n) => {
		acc.push(String(n.key));
		if (n.children?.length) acc.push(...flattenKeys(n.children));
		return acc;
	}, []);
const collectDescendantKeys = (node: IStructure): string[] => {
	const acc: string[] = [];
	const dfs = (n: IStructure) => {
		if (n.children?.length) {
			for (const c of n.children) {
				acc.push(String(c.key));
				dfs(c);
			}
		}
	};
	dfs(node);
	return acc;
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
		setCheckedNodes,
	} = useTreeStore();
	const { meterType } = useParams();
	const [activeKey, setActiveKey] = React.useState<string | null>(null);
	const [activeHasChild, setActiveHasChild] = React.useState<boolean>(false);
	const [loadedKeys, setLoadedKeys] = React.useState<string[]>([]);

	const queryClient = useQueryClient(); // Только один вызов!

	const [queryParams, setQueryParams] = useQueryStates({
		selectedStructure: parseAsString.withDefault(''),
		selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
		meterStatus: parseAsString.withDefault('ALL'),
		searchQueryText: parseAsString.withDefault(''),
		searchQueryField: parseAsString.withDefault('title'),
		page: parseAsInteger.withDefault(1),
		recordsPerPage: parseAsInteger.withDefault(PAGE_SIZE),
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

	// const {
	// 	refetch: refetchChildren,
	// 	isLoading: childrenLoading,
	// 	data: childrenData,
	// } = useChildrenQuery(
	// 	activeKey as string,
	// 	queryParams.meterStatus as TMeterStatus,
	// 	withMeters
	// );
	const {
		refetch: refetchChildren,
		isLoading: childrenLoading,
		data: childrenData,
	} = useChildrenQuery(
		activeKey,
		queryParams.meterStatus as TMeterStatus,
		withMeters,
		activeHasChild
	);

	// Выбираем, какое дерево отображать
	const displayTree =
		queryParams.searchQueryText.length > 0 && searchData
			? searchData
			: rootData || [];

	// const handleExpand = (
	// 	keys: Key[],
	// 	info: {
	// 		node: EventDataNode<any>;
	// 		expanded: boolean;
	// 		nativeEvent: MouseEvent;
	// 	}
	// ) => {
	// 	setExpandedKeys(keys);
	// };

	const handleExpand = async (
		keys: Key[],
		info: { node: EventDataNode<IStructure>; expanded: boolean }
	) => {
		setExpandedKeys(keys.map(String));

		const n = info.node as IStructure;
		const parentKey = String(n.key);
		const hasChildFlag = !!n.hasChild;
		setActiveKey(parentKey);

		setActiveHasChild(hasChildFlag); // 👈 вот это важно
		// если раскрыли, у узла есть дети, но они ещё не подгружены – подгрузим
		const noChildrenYet = info.expanded && hasChildFlag && !n.children?.length;

		if (noChildrenYet) {
			// важно: установить activeKey, чтобы сработал useChildrenQuery
			setActiveKey(parentKey);

			const res = await refetchChildren();
			const children = (res.data || []) as IStructure[];

			if (children.length) {
				// мёрджим детей в кэш root (как у тебя в onLoadData/useEffect)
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
								if (String(node.key) === parentKey) {
									return {
										...node,
										children: mergeUniqueChildren(node.children, children),
									};
								}
								return node.children
									? { ...node, children: updateTree(node.children) }
									: node;
							});
						return updateTree(oldData);
					}
				);

				// если родитель был отмечен — автокаскад на новых детей
				const prev = checkedKeys;
				const s = new Set((prev ?? []).map(String));
				if (s.has(parentKey)) {
					for (const k of flattenKeys(children)) s.add(k);
					setCheckedKeys(Array.from(s) as Key[]);
				}
			}
		}
	};

	const switcherIcon = (obj: any) => {
		const isGroup =
			obj.data.icon === 'map' ||
			obj.data.icon === 'feeder' ||
			obj.data.icon === 'substation';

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
			if (meterType === 'electric') {
				return <IconBoltFilled size={14} />;
			}
			if (meterType === 'water') {
				return <IconDroplet size={14} />;
			}
			if (meterType === 'gas') {
				return <IconFlame size={14} />;
			}
			if (meterType === 'warm') {
				return <IconTemperatureSun size={14} />;
			}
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
				const children = item.children
					? convertToTreeNodes(item.children)
					: undefined;
				return {
					...item,
					key: String(item.key),
					isLeaf: !item.hasChild && !children?.length,
					title: (
						<StructureTreeItem
							node={item}
							search={queryParams.searchQueryText}
						/>
					),
					children,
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

	// useEffect(() => {
	// 	if (childrenData && childrenData.length > 0) {
	// 		const parentKey = childrenData[0]?.parentKey;
	// 		queryClient.setQueryData(
	// 			[
	// 				'rootStructureMeters',
	// 				meterType as TMeterType,
	// 				queryParams.meterStatus,
	// 				withMeters,
	// 			],
	// 			(oldData: IStructure[] | undefined) => {
	// 				if (!oldData) return oldData;
	// 				const updateTree = (nodes: IStructure[]): IStructure[] =>
	// 					nodes.map((node) => {
	// 						if (
	// 							node.key.toString() === parentKey &&
	// 							childrenData[0]?.parentKey === parentKey
	// 						) {
	// 							return {
	// 								...node,
	// 								children: mergeUniqueChildren(node.children, childrenData),
	// 							};
	// 						}
	// 						if (node.children) {
	// 							return { ...node, children: updateTree(node.children) };
	// 						}
	// 						return node;
	// 					});
	// 				return updateTree(oldData);
	// 			}
	// 		);
	// 	}
	// }, [childrenData]);

	// Устанавливаем expandedKeys после поиска, чтобы развернуть найденные узлы

	useEffect(() => {
		if (childrenData && childrenData.length > 0) {
			const parentKey = String(childrenData[0]?.parentKey);

			// 2.1) Обновляем дерево (как у тебя было)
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
								String(node.key) === parentKey &&
								String(childrenData[0]?.parentKey) === parentKey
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

			// 2.2) ЕСЛИ родитель уже отмечен — отметить только что догруженных детей
			const prev = checkedKeys;
			if (prev && prev.length > 0) {
				const prevSet = new Set(prev.map(String));
				if (prevSet.has(parentKey)) {
					// родитель отмечен — добавить ключи детей
					const newChildKeys = flattenKeys(childrenData);
					for (const k of newChildKeys) prevSet.add(k);
					setCheckedKeys(Array.from(prevSet) as Key[]);
				}
			}
		}
	}, [childrenData]); // остальные deps как были

	const { clear } = useSelectedMetersStore();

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
		// <Tree
		// 	fieldNames={fieldNames}
		// 	aria-label="Structure Tree"
		// 	expandedKeys={expandedKeys}
		// 	onExpand={handleExpand}
		// 	treeData={convertToTreeNodes(displayTree)}
		// 	selectable={true}
		// 	draggable={isEditable}
		// 	expandAction="click"
		// 	height={height}
		// 	itemHeight={35}
		// 	switcherIcon={switcherIcon}
		// 	onSelect={(selectedKeys, info) => {
		// 		setQueryParams({ selectedStructure: info.node.key.toString() });
		// 		setActiveKey(info.node.key.toString());
		// 	}}
		// 	checkable={checkable}
		// 	checkedKeys={checkedKeys}
		// 	//loadData={onLoadData}
		// 	onLoad={(loadedKeys, info) => {
		// 		setLoadedKeys(loadedKeys.map((key) => key.toString()));
		// 		console.log('loadedKeys', loadedKeys);
		// 	}}
		// 	checkStrictly={true}
		// 	loadedKeys={[]}
		// 	//defaultCheckedKeys={defaultCheckedKeys}
		// 	// onCheck={(checked, info) => {
		// 	// 	if (Array.isArray(checked)) {
		// 	// 		setCheckedKeys(checked);
		// 	// 	} else {
		// 	// 		setCheckedKeys(checked.checked);
		// 	// 	}
		// 	// }}
		// 	// onCheck={(checkedArg) => {
		// 	// 	const raw = Array.isArray(checkedArg) ? checkedArg : checkedArg.checked;
		// 	// 	setCheckedKeys(leafOnly(raw, displayTree));
		// 	// }}
		// 	onCheck={(checkedArg) => {
		// 		// В strict-режиме rc-tree возвращает объект { checked, halfChecked }
		// 		const next = Array.isArray(checkedArg)
		// 			? checkedArg
		// 			: checkedArg.checked;
		// 		setCheckedKeys(next.map(String)); // ничего не «листо-фильтруем»
		// 	}}
		// />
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
				clear();
				const key = info.node.key.toString();
				const node = info.node as IStructure;

				setQueryParams({
					selectedStructure: key,
					page: 1,
					recordsPerPage: PAGE_SIZE,
				});
				setActiveKey(key);
				setActiveHasChild(!!node.hasChild); // лист → false → запрос не пойдет
			}}
			checkable={checkable}
			checkedKeys={checkedKeys}
			checkStrictly={true} // оставляем strict, чтобы клик по ребёнку не трогал предков
			// Если нужно — можно снова включить ленивую загрузку:
			// loadData={onLoadData}

			// onCheck={(checkedArg, info) => {
			// 	// rc-tree в strict режиме отдаёт { checked, halfChecked }
			// 	const prev = Array.isArray(checkedArg)
			// 		? checkedArg
			// 		: checkedArg.checked;
			// 	const next = new Set(prev.map(String));

			// 	const key = String(info.node.key);
			// 	const isChecking = info.checked === true; // true если чекбокс стал включён
			// 	// Находим узел в текущем дереве (работает для уже подгруженных детей)
			// 	const node = findNodeByKey(displayTree, key);

			// 	// Есть ли у узла дети? (реальные, подгруженные прямо сейчас)
			// 	const hasLoadedChildren = !!node?.children?.length;

			// 	if (hasLoadedChildren) {
			// 		const descendants = collectDescendantKeys(node!);
			// 		if (isChecking) {
			// 			next.add(key);
			// 			for (const d of descendants) next.add(d);
			// 		} else {
			// 			next.delete(key);
			// 			for (const d of descendants) next.delete(d);
			// 		}
			// 	} else {
			// 		// Лист или дети ещё не подгружены — меняем только текущий ключ
			// 		if (isChecking) next.add(key);
			// 		else next.delete(key);
			// 	}

			// 	setCheckedKeys(Array.from(next));
			// }}
			// onCheck={(checkedArg, info) => {
			// 	// rc-tree в strict режиме отдаёт { checked, halfChecked }
			// 	const prev = Array.isArray(checkedArg)
			// 		? checkedArg
			// 		: checkedArg.checked;
			// 	const next = new Set(prev.map(String));

			// 	const key = String(info.node.key);
			// 	const isChecking = info.checked === true; // true если чекбокс стал включён
			// 	// Находим узел в текущем дереве (работает для уже подгруженных детей)
			// 	const node = findNodeByKey(displayTree, key);

			// 	// Есть ли у узла дети? (реальные, подгруженные прямо сейчас)
			// 	const hasLoadedChildren = !!node?.children?.length;

			// 	if (hasLoadedChildren) {
			// 		const descendants = collectDescendantKeys(node!);
			// 		if (isChecking) {
			// 			next.add(key);
			// 			for (const d of descendants) next.add(d);
			// 		} else {
			// 			next.delete(key);
			// 			for (const d of descendants) next.delete(d);
			// 		}
			// 	} else {
			// 		// Лист или дети ещё не подгружены — меняем только текущий ключ
			// 		if (isChecking) next.add(key);
			// 		else next.delete(key);
			// 	}

			// 	const nextArr = Array.from(next);

			// 	setCheckedKeys(nextArr);

			// 	console.log('nextArr', nextArr);
			// 	console.log('displayTree', displayTree);

			// 	// 👇 ДОБАВЛЕНО: собираем инфу по выбранным листьям
			// 	// 1) берём только листья в текущем displayTree
			// 	const leafKeys = leafOnly(nextArr, displayTree);

			// 	console.log('leafKeys', leafKeys);

			// 	const selected = leafKeys
			// 		.map((k) => findNodeByKey(displayTree, k))
			// 		//.filter((n): n is IStructure => !!n)
			// 		.map((n) => ({
			// 			id: String(n?.key),
			// 			// тут подставь поле, которое реально хранит название структуры
			// 			// если в IStructure это `name` — ставь name; если `title` — ставь title
			// 			name: (n as any).title ?? (n as any).name ?? String(n?.key),
			// 		}));

			// 	console.log('selected', selected);

			// 	setCheckedNodes(selected);
			// }}
			onCheck={(checkedArg, info) => {
				// strict mode → либо массив, либо { checked, halfChecked }
				const prev = Array.isArray(checkedArg)
					? checkedArg
					: checkedArg.checked;
				const next = new Set(prev.map(String));

				const key = String(info.node.key);
				const isChecking = info.checked === true;

				const node = findNodeByKey(displayTree, key);
				const hasLoadedChildren = !!node?.children?.length;

				if (hasLoadedChildren) {
					const descendants = collectDescendantKeys(node!);
					if (isChecking) {
						next.add(key);
						for (const d of descendants) next.add(d);
					} else {
						next.delete(key);
						for (const d of descendants) next.delete(d);
					}
				} else {
					// лист или дети ещё не подгружены
					if (isChecking) next.add(key);
					else next.delete(key);
				}

				const nextArr = Array.from(next);
				setCheckedKeys(nextArr);

				// 🔥 вместо leafOnly — просто берём все выбранные ключи
				const selected = nextArr
					.map((k) => findNodeByKey(displayTree, String(k)))
					.filter((n): n is IStructure => !!n)
					.map((n) => ({
						id: String(n.key),
						// подставь правильное поле названия
						// если в IStructure есть `title: string` с названием — оставь так
						// если имя хранится в другом поле (`name`, `fullName` и т.п.) — поменяй
						name: (n as any).title ?? (n as any).name ?? String(n.key),
					}));

				console.log('selected', selected);
				setCheckedNodes(selected);
			}}
		/>
	);
};
