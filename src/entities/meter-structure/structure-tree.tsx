'use client';

import { Center, Loader, Stack, Text } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
	parseAsArrayOf,
	parseAsInteger,
	parseAsString,
	useQueryStates,
} from 'nuqs';

import { useParams } from 'next/navigation';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NodeApi, TreeApi } from 'react-arborist';
import { Tree } from 'react-arborist';

import { useSelectedMetersStore } from '@/features/readout/readout-detail/lib/selected-meters-store';

import { PAGE_SIZE, TMeterType } from '@/shared';

import {
	getStructureChildren,
	getStructureMetersBySearch,
} from './api/structure-api';
import { useRootStructureMeters } from './lib/use-structure-api';
import { useTreeStore } from './lib/use-tree-rc-store';
import { IStructure, TMeterStatus } from './types/structureType';
import { StructureTreeRow } from './ui/StructureTreeRow';

// Build tree from flat array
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

// Search hook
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
	const { data, isLoading, refetch } = useQuery({
		queryKey: ['structure-by-search', search, status, type, field],
		queryFn: () =>
			getStructureMetersBySearch({
				search,
				status,
				type,
				field,
				groupIds: [],
				withMeters,
			}),
		enabled: !!search && search.length >= 4,
		select: (data) => buildTreeFromFlat(data),
	});
	return { data, isLoading, refetch };
};

// Helper functions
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

// Merge children helper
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

export const RCStructureTree = ({
	isEditable,
	checkable = false,
	defaultCheckedKeys,
	withMeters = true,
	height = 200,
	dndRootElement = null,
	selectionMode: selectionModeProp,
}: {
	isEditable: boolean;
	checkable?: boolean;
	defaultCheckedKeys?: string[];
	withMeters?: boolean;
	height?: number;
	/** Ограничивает DnD дерева этим элементом (react-dnd), чтобы не блокировать DnD в других частях страницы (напр. таблица). */
	dndRootElement?: HTMLElement | null;
	/** Режим выбора: 'cascade' — чекбоксы с каскадом, 'individual' — чекбоксы без каскада (каждый узел отдельно) */
	selectionMode?: 'cascade' | 'individual';
}) => {
	const {
		checkedKeys,
		setCheckedKeys,
		setCheckedNodes,
		selectionMode: selectionModeStore,
	} = useTreeStore();

	const selectionMode = selectionModeProp ?? selectionModeStore;

	const { meterType } = useParams();
	const queryClient = useQueryClient();
	const treeRef = useRef<TreeApi<IStructure>>(null);
	const { clear } = useSelectedMetersStore();

	const [loadingNodeId, setLoadingNodeId] = useState<string | null>(null);
	const [treeData, setTreeData] = useState<IStructure[]>([]);

	const [queryParams, setQueryParams] = useQueryStates({
		selectedStructure: parseAsString.withDefault(''),
		selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
		meterStatus: parseAsString.withDefault('ALL'),
		searchQueryText: parseAsString.withDefault(''),
		searchQueryField: parseAsString.withDefault('title'),
		page: parseAsInteger.withDefault(1),
		recordsPerPage: parseAsInteger.withDefault(PAGE_SIZE),
	});

	// Root data query
	const { data: rootData, isLoading: rootLoading } = useRootStructureMeters(
		meterType as TMeterType,
		queryParams.meterStatus as TMeterStatus,
		queryParams.searchQueryText,
		withMeters
	);

	// Search data query
	const { data: searchData, isLoading: searchLoading } =
		useGetStructureBySearch({
			search: queryParams.searchQueryText,
			status: queryParams.meterStatus as TMeterStatus,
			type: meterType as TMeterType,
			field: queryParams.searchQueryField as
				| 'personalAccountNumber'
				| 'title'
				| 'fio',
			withMeters,
		});

	// Set tree data from root
	useEffect(() => {
		if (rootData && !queryParams.searchQueryText) {
			setTreeData(rootData);
		}
	}, [rootData, queryParams.searchQueryText]);

	// Display tree - either search results or root data
	const displayTree = useMemo(() => {
		if (queryParams.searchQueryText.length > 0 && searchData) {
			return searchData;
		}
		return treeData.length > 0 ? treeData : rootData || [];
	}, [queryParams.searchQueryText, searchData, treeData, rootData]);

	// Auto expand on search
	useEffect(() => {
		if (queryParams.searchQueryText.length > 0 && searchData) {
			setTimeout(() => {
				treeRef.current?.openAll();
			}, 0);
		}
	}, [queryParams.searchQueryText, searchData]);

	// Load children
	const handleLoadChildren = useCallback(
		async (nodeId: string) => {
			setLoadingNodeId(nodeId);
			try {
				const children = await getStructureChildren({
					meterStructureId: nodeId,
					status: queryParams.meterStatus as TMeterStatus,
					withMeters,
				});

				if (children && children.length > 0) {
					// Update tree data
					setTreeData((prev) => {
						const updateTree = (nodes: IStructure[]): IStructure[] =>
							nodes.map((node) => {
								if (String(node.key) === nodeId) {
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
						return updateTree(prev);
					});

					// Update cache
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
									if (String(node.key) === nodeId) {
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

					// Auto-check children if parent is checked
					if (checkedKeys?.includes(nodeId)) {
						const childKeys = flattenKeys(children);
						const newCheckedKeys = new Set([...checkedKeys, ...childKeys]);
						setCheckedKeys(Array.from(newCheckedKeys));
					}
				}
			} finally {
				setLoadingNodeId(null);
			}
		},
		[
			queryParams.meterStatus,
			withMeters,
			meterType,
			queryClient,
			checkedKeys,
			setCheckedKeys,
		]
	);

	// Handle node selection
	const handleActivate = useCallback(
		(node: NodeApi<IStructure>) => {
			clear();
			const key = String(node.data.key);
			setQueryParams({
				selectedStructure: key,
				page: 1,
				recordsPerPage: PAGE_SIZE,
			});
		},
		[clear, setQueryParams]
	);

	// Handle checkbox
	const handleCheck = useCallback(
		(key: string, checked: boolean) => {
			let nextArr: string[];

			if (selectionMode === 'individual') {
				// Без каскада: toggle отдельного узла
				const next = new Set((checkedKeys || []).map(String));
				if (checked) next.add(key);
				else next.delete(key);
				nextArr = Array.from(next);
			} else {
				// Cascade-поведение: родитель + все дети
				const next = new Set((checkedKeys || []).map(String));
				const node = findNodeByKey(displayTree, key);
				const hasLoadedChildren = !!node?.children?.length;

				if (hasLoadedChildren) {
					const descendants = collectDescendantKeys(node!);
					if (checked) {
						next.add(key);
						for (const d of descendants) next.add(d);
					} else {
						next.delete(key);
						for (const d of descendants) next.delete(d);
					}
				} else {
					if (checked) next.add(key);
					else next.delete(key);
				}

				nextArr = Array.from(next);
			}

			setCheckedKeys(nextArr);

			// Update checked nodes info
			const selected = nextArr
				.map((k) => findNodeByKey(displayTree, String(k)))
				.filter((n): n is IStructure => !!n)
				.map((n) => ({
					id: String(n.key),
					name:
						typeof n.title === 'string'
							? n.title
							: ((n as any).name ?? String(n.key)),
				}));

			setCheckedNodes(selected);
		},
		[checkedKeys, displayTree, setCheckedKeys, setCheckedNodes, selectionMode]
	);

	// Render row
	const renderRow = useCallback(
		(props: any) => (
			<StructureTreeRow
				{...props}
				selectedKey={queryParams.selectedStructure}
				searchText={queryParams.searchQueryText}
				checkable={checkable}
				checkedKeys={checkedKeys || []}
				onCheck={handleCheck}
				onLoadChildren={handleLoadChildren}
				isLoading={loadingNodeId === String(props.node.data.key)}
				selectionMode={selectionMode}
			/>
		),
		[
			queryParams.selectedStructure,
			queryParams.searchQueryText,
			checkable,
			checkedKeys,
			handleCheck,
			handleLoadChildren,
			loadingNodeId,
			selectionMode,
		]
	);

	const { height: viewportHeight } = useViewportSize();
	const treeHeight = height || Math.max(300, viewportHeight - 400);

	const isTreeLoading = rootLoading || searchLoading;

	if (isTreeLoading && displayTree.length === 0) {
		return (
			<Center h={'calc(100vh - 400px)'}>
				<Loader size="md" />
			</Center>
		);
	}

	// Empty state для поиска: показываем текст, если поиск уже выполнялся (>= 4 символов)
	// и вернул пустой список.
	const isSearchQueryEnabled = queryParams.searchQueryText.length >= 4;
	const shouldShowEmptySearch =
		isSearchQueryEnabled &&
		!isTreeLoading &&
		searchData !== undefined &&
		searchData.length === 0;

	if (shouldShowEmptySearch) {
		const requestText = queryParams.searchQueryText;
		return (
			<Center h={treeHeight} w="100%">
				<Text fw={600} size="sm" color="dimmed" ta="center">
						По запросу &quot;{requestText}&quot; ничего не найдено
				</Text>
			</Center>
		);
	}

	return (
		<Stack gap="xs">
			<div style={{ position: 'relative' }}>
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

				<Tree<IStructure>
					ref={treeRef as any}
					data={displayTree}
					idAccessor={(node) => String(node.key)}
					childrenAccessor={(node) => {
						if (node.hasChild || (node.children && node.children.length > 0)) {
							return node.children ?? [];
						}
						return null;
					}}
					openByDefault={false}
					height={treeHeight}
					width="100%"
					rowHeight={36}
					indent={0}
					overscanCount={5}
					selection={queryParams.selectedStructure || undefined}
					onActivate={handleActivate}
					disableDrag={!isEditable}
					disableDrop={() => true}
					dndRootElement={dndRootElement}
				>
					{renderRow}
				</Tree>
			</div>
		</Stack>
	);
};
