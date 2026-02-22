'use client';

import {
	Button,
	Center,
	Group,
	InputBase,
	Loader,
	Popover,
	Stack,
	Text,
	TextInput,
} from '@mantine/core';
import {
	IconCheck,
	IconChevronDown,
	IconChevronUp,
	IconSearch,
	IconX,
} from '@tabler/icons-react';
import { useDebouncedValue } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NodeApi, TreeApi } from 'react-arborist';
import { Tree } from 'react-arborist';

import {
	getStructureChildren,
	getStructureMetersBySearch,
} from '@/entities/meter-structure/api/structure-api';
import { useRootStructureMeters } from '@/entities/meter-structure/lib/use-structure-api';
import { StructureTreeRow } from '@/entities/meter-structure/ui/StructureTreeRow';
import type { IStructure, TMeterType } from '@/shared';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mergeChildrenIntoTree = (
	nodes: IStructure[],
	parentId: string,
	children: IStructure[],
): IStructure[] =>
	nodes.map((node) => {
		if (String(node.key) === parentId) {
			const existing = new Map(
				(node.children ?? []).map((c) => [c.key, c]),
			);
			children.forEach((c) => {
				if (!existing.has(c.key)) existing.set(c.key, c);
			});
			return { ...node, children: Array.from(existing.values()) };
		}
		if (node.children?.length) {
			return {
				...node,
				children: mergeChildrenIntoTree(node.children, parentId, children),
			};
		}
		return node;
	});

const findNodeTitle = (nodes: IStructure[], key: string): string | null => {
	for (const n of nodes) {
		if (String(n.key) === key) {
			return typeof n.title === 'string' ? n.title : String(n.key);
		}
		if (n.children?.length) {
			const found = findNodeTitle(n.children, key);
			if (found) return found;
		}
	}
	return null;
};

/** Icons that represent group (non-meter) nodes. */
const GROUP_ICONS = new Set(['map', 'feeder', 'substation']);

const isGroupNode = (node: IStructure): boolean => GROUP_ICONS.has(node.icon);

/** Recursively remove meter nodes, keeping only groups. */
const keepGroupsOnly = (nodes: IStructure[]): IStructure[] =>
	nodes
		.filter(isGroupNode)
		.map((node) => ({
			...node,
			children: node.children?.length
				? keepGroupsOnly(node.children)
				: node.children,
		}));

/** Build tree from flat array returned by search API. */
const buildTreeFromFlat = (nodes: IStructure[]): IStructure[] => {
	const nodeMap = new Map<string, IStructure & { children: IStructure[] }>();
	const roots: (IStructure & { children: IStructure[] })[] = [];

	for (const node of nodes) {
		nodeMap.set(node.key, { ...node, children: [] });
	}

	for (const node of nodes) {
		const mapped = nodeMap.get(node.key)!;
		if (node.parentKey) {
			const parent = nodeMap.get(node.parentKey);
			if (parent) {
				parent.children.push(mapped);
			} else {
				roots.push(mapped);
			}
		} else {
			roots.push(mapped);
		}
	}
	return roots;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

type GroupTreeSelectProps = {
	meterType: string;
	savedGroupId: string | null;
	onConfirm: (groupId: string | null) => void;
};

export const GroupTreeSelect = ({
	meterType,
	savedGroupId,
	onConfirm,
}: GroupTreeSelectProps) => {
	// Popover state
	const [opened, setOpened] = useState(false);

	// Search
	const [searchText, setSearchText] = useState('');
	const [debouncedSearch] = useDebouncedValue(searchText, 300);

	// Draft selection (local only, never touches URL)
	const [draftSelectedGroupId, setDraftSelectedGroupId] = useState<
		string | null
	>(savedGroupId);

	// Tree data with lazily merged children
	const [treeData, setTreeData] = useState<IStructure[]>([]);
	const [loadingNodeId, setLoadingNodeId] = useState<string | null>(null);

	const treeRef = useRef<TreeApi<IStructure>>(null);

	// Fetch root groups (no meters)
	const { data: rootData, isLoading: rootLoading } = useRootStructureMeters(
		meterType as TMeterType,
		'ALL',
		'',
		false,
	);

	// Server-side search query
	const { data: searchData, isLoading: searchLoading } = useQuery({
		queryKey: [
			'group-tree-search',
			debouncedSearch,
			meterType,
		],
		queryFn: () =>
			getStructureMetersBySearch({
				search: debouncedSearch.trim(),
				status: 'ALL',
				type: meterType as TMeterType,
				field: 'title',
				groupIds: [],
				withMeters: false,
			}),
		enabled: debouncedSearch.trim().length >= 2,
		select: (data) => keepGroupsOnly(buildTreeFromFlat(data)),
	});

	// Seed tree data from root query (groups only)
	useEffect(() => {
		if (rootData) setTreeData(keepGroupsOnly(rootData));
	}, [rootData]);

	const fullTree = useMemo(
		() => (treeData.length > 0 ? treeData : keepGroupsOnly(rootData ?? [])),
		[treeData, rootData],
	);

	const isSearching = debouncedSearch.trim().length >= 2;

	// Show search results when searching, otherwise show the normal tree
	const displayTree = useMemo(() => {
		if (isSearching && searchData) return searchData;
		return fullTree;
	}, [isSearching, searchData, fullTree]);

	// Auto-expand all nodes when search results arrive
	useEffect(() => {
		if (isSearching && searchData && treeRef.current) {
			treeRef.current.openAll();
		}
	}, [isSearching, searchData]);

	// Label for the trigger button
	const selectedLabel = useMemo(() => {
		if (!savedGroupId || savedGroupId === 'all') return 'Все группы';
		return findNodeTitle(fullTree, savedGroupId) ?? 'Группа';
	}, [savedGroupId, fullTree]);

	// ------ Popover handlers ------

	const handleOpen = useCallback(() => {
		setDraftSelectedGroupId(savedGroupId);
		setSearchText('');
		setOpened(true);
	}, [savedGroupId]);

	const handleConfirm = useCallback(() => {
		onConfirm(draftSelectedGroupId);
		setSearchText('');
		setOpened(false);
	}, [draftSelectedGroupId, onConfirm]);

	const handleCancel = useCallback(() => {
		setDraftSelectedGroupId(savedGroupId);
		setSearchText('');
		setOpened(false);
	}, [savedGroupId]);

	// ------ Tree handlers ------

	const handleLoadChildren = useCallback(async (nodeId: string) => {
		setLoadingNodeId(nodeId);
		try {
			const children = await getStructureChildren({
				meterStructureId: nodeId,
				status: 'ALL',
				withMeters: false,
			});
			if (children?.length) {
				const groupChildren = keepGroupsOnly(children);
				setTreeData((prev) =>
					mergeChildrenIntoTree(prev, nodeId, groupChildren),
				);
			}
		} finally {
			setLoadingNodeId(null);
		}
	}, []);

	const handleActivate = useCallback((node: NodeApi<IStructure>) => {
		setDraftSelectedGroupId(String(node.data.key));
	}, []);

	// ------ Row renderer (reuses StructureTreeRow) ------

	const renderRow = useCallback(
		(props: any) => (
			<StructureTreeRow
				{...props}
				selectedKey={draftSelectedGroupId}
				searchText={searchText}
				checkable={false}
				checkedKeys={[]}
				onLoadChildren={handleLoadChildren}
				isLoading={loadingNodeId === String(props.node.data.key)}
			/>
		),
		[draftSelectedGroupId, searchText, handleLoadChildren, loadingNodeId],
	);

	// Draft label shown above buttons
	const draftLabel = useMemo(() => {
		if (!draftSelectedGroupId || draftSelectedGroupId === 'all')
			return null;
		return findNodeTitle(fullTree, draftSelectedGroupId);
	}, [draftSelectedGroupId, fullTree]);

	return (
		<Popover
			opened={opened}
			onChange={setOpened}
			width={360}
			position="bottom-start"
			shadow="md"
		>
			<Popover.Target>
				<InputBase
					component="button"
					type="button"
					variant="filled"
					pointer
					rightSection={
						opened ? (
							<IconChevronUp size={16} />
						) : (
							<IconChevronDown size={16} />
						)
					}
					onClick={handleOpen}
				>
					{selectedLabel}
				</InputBase>
			</Popover.Target>

			<Popover.Dropdown p={0}>
				<Stack gap={0}>
					{/* Search */}
					<TextInput
						placeholder="Поиск..."
						size="sm"
						leftSection={<IconSearch size={14} />}
						value={searchText}
						onChange={(e) => setSearchText(e.currentTarget.value)}
						styles={{
							input: { border: 'none', borderBottom: '1px solid var(--mantine-color-gray-2)', borderRadius: 0 },
						}}
						rightSection={
							searchText ? (
								<IconX
									size={14}
									style={{ cursor: 'pointer' }}
									onClick={() => setSearchText('')}
								/>
							) : null
						}
					/>

					{/* "All groups" option */}
					<Group
						gap={8}
						px="sm"
						py={8}
						style={{
							borderBottom: '1px solid var(--mantine-color-gray-2)',
							cursor: 'pointer',
							backgroundColor:
								draftSelectedGroupId === 'all'
									? 'var(--mantine-color-blue-light)'
									: undefined,
						}}
						onClick={() => setDraftSelectedGroupId('all')}
						onMouseEnter={(e) => {
							if (draftSelectedGroupId !== 'all')
								(e.currentTarget as HTMLDivElement).style.backgroundColor =
									'rgba(0, 0, 0, 0.04)';
						}}
						onMouseLeave={(e) => {
							(e.currentTarget as HTMLDivElement).style.backgroundColor =
								draftSelectedGroupId === 'all'
									? 'var(--mantine-color-blue-light)'
									: 'transparent';
						}}
					>
						<Text size="sm" fw={600}>
							Все группы
						</Text>
					</Group>

					{/* Tree area */}
					{(rootLoading || searchLoading) && displayTree.length === 0 ? (
						<Center py="xl">
							<Loader size="sm" />
						</Center>
					) : (
						<div style={{ padding: '8px 4px 0' }}>
							<Tree<IStructure>
								ref={treeRef as any}
								data={displayTree}
								idAccessor={(node) => String(node.key)}
								childrenAccessor={(node) => {
									if (
										node.hasChild ||
										(node.children && node.children.length > 0)
									) {
										return node.children ?? [];
									}
									return null;
								}}
								openByDefault={false}
								height={300}
								width={340}
								rowHeight={36}
								indent={0}
								overscanCount={5}
								selection={draftSelectedGroupId ?? undefined}
								onActivate={handleActivate}
								disableDrag={true}
								disableDrop={() => true}
							>
								{renderRow}
							</Tree>
						</div>
					)}

					{/* Selected group label + Confirm / Cancel */}
					<Group
						justify="space-between"
						gap="xs"
						p="xs"
						style={{
							borderTop: '1px solid var(--mantine-color-gray-2)',
						}}
					>
						<Text size="sm" c="dimmed" truncate style={{ flex: 1 }}>
							{draftLabel ?? 'Не выбрано'}
						</Text>

						<Group gap="xs">
							<Button
								variant="subtle"
								color="gray"
								size="xs"
								leftSection={<IconX size={14} />}
								onClick={handleCancel}
							>
								Отмена
							</Button>
							<Button
								variant="filled"
								size="xs"
								leftSection={<IconCheck size={14} />}
								onClick={handleConfirm}
							>
								Применить
							</Button>
						</Group>
					</Group>
				</Stack>
			</Popover.Dropdown>
		</Popover>
	);
};
