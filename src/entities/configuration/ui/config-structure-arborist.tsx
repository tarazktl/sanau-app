// entities/configuration/ui/config-structure-arborist.tsx
'use client';

import {
	ActionIcon,
	Button,
	Center,
	Group,
	Loader,
	Menu,
	Stack,
	TextInput,
	Tooltip,
} from '@mantine/core';
import { useDebouncedValue, useHotkeys } from '@mantine/hooks';
import { openConfirmModal } from '@mantine/modals';
import {
	IconArrowDown,
	IconArrowUp,
	IconFolder,
	IconPlus,
	IconSearch,
	IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parseAsArrayOf, parseAsString, useQueryStates } from 'nuqs';

import { useParams } from 'next/navigation';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TreeApi } from 'react-arborist';
import { Tree } from 'react-arborist';

import {
	deleteStructure,
	getStructureList,
	reorderConfig,
} from '@/entities/configuration/api/configuration-api';

import {
	TMeterType,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
	useCreateQueryParam,
} from '@/shared';

import { moveInTree, removeNode } from '../helpers/tree-utils';
import { buildFlatIndex, searchInIndex } from '../lib/search-index';
import type { IConfigType } from '../types/configuration-type';

import { ConfigTreeRow } from './ConfigTreeRow';

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

function findPathByKey(
	nodes: IConfigType[] = [],
	key: string,
	path: IConfigType[] = []
): IConfigType[] {
	for (const node of nodes) {
		const currentPath = [...path, node];

		if (String(node.key) === String(key)) {
			return currentPath;
		}

		if (node.children?.length) {
			const result = findPathByKey(
				node.children as IConfigType[],
				key,
				currentPath
			);
			if (result.length) return result;
		}
	}

	return [];
}

type Props = {
	isEditable?: boolean;
	openCreateModal?: (
		parentKey: string | null,
		parentName: string | null,
		icon: string | null
	) => void;
	openEditModal?: (
		structureName: string | null,
		key: string,
		icon: string | null
	) => void;
	selectedKey?: string | null;
	width?: number;
};

export function ConfigStructureTreeArborist({
	isEditable = false,
	openCreateModal,
	openEditModal,
	selectedKey = null,
	width = 600,
}: Props) {
	const { meterType } = useParams();
	const qc = useQueryClient();
	const { setQueryParam } = useCreateQueryParam();

	const [queryParams, setQueryParams] = useQueryStates({
		selectedStructure: parseAsString.withDefault(''),
		selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
		selectedStructureTitle: parseAsString.withDefault(''),
		selectedStructurePath: parseAsArrayOf(parseAsString).withDefault([]),
	});

	const { data, isLoading } = useQuery({
		queryKey: ['configStructure-edit', meterType],
		queryFn: () => getStructureList(meterType as TMeterType),
		staleTime: 120_000,
	});

	// ✅ Единственный источник правды — React Query
	const treeData = useMemo(() => data ?? [], [data]);

	// Буфер "изменённых перемещений"
	const [pendingMoves, setPendingMoves] = useState<
		Array<{ childKey: string; parentKey: string | null; index: number }>
	>([]);

	const treeRef = useRef<TreeApi<IConfigType>>(null);
	const programmaticSelect = useRef(false);

	const [query, setQuery] = useState('');
	const [q] = useDebouncedValue(query, 150);

	const { flat, buckets } = useMemo(
		() => buildFlatIndex<IConfigType>(treeData),
		[treeData]
	);
	const matches = useMemo(
		() => searchInIndex<IConfigType>(q, flat, buckets, 6000),
		[q, flat, buckets]
	);

	const matchSet = useMemo(() => new Set(matches.map((m) => m.key)), [matches]);
	const [activeMatchIdx, setActiveMatchIdx] = useState(0);

	useEffect(() => {
		if (!q || !treeRef.current || matches.length === 0) return;

		const api = treeRef.current;
		programmaticSelect.current = true;

		for (const m of matches.slice(0, 50)) api.openParents(m.key);
		api.scrollTo(matches[0].key, 'smart');
		setActiveMatchIdx(0);

		queueMicrotask(() => {
			programmaticSelect.current = false;
		});
	}, [q, matches]);

	const gotoMatch = useCallback(
		(dir: 1 | -1) => {
			if (!matches.length || !treeRef.current) return;
			let idx = activeMatchIdx + dir;
			if (idx < 0) idx = matches.length - 1;
			if (idx >= matches.length) idx = 0;
			setActiveMatchIdx(idx);

			const m = matches[idx];
			const api = treeRef.current;
			programmaticSelect.current = true;
			api.openParents(m.key);
			api.scrollTo(m.key, 'smart');
			api.select(m.key);
			queueMicrotask(() => {
				programmaticSelect.current = false;
			});
		},
		[matches, activeMatchIdx]
	);

	useHotkeys([
		['Enter', () => gotoMatch(1)],
		['Shift+Enter', () => gotoMatch(-1)],
		['mod+f', (e) => e.preventDefault()],
		['F3', () => gotoMatch(1)],
		['Shift+F3', () => gotoMatch(-1)],
	]);

	// ✅ onMoveBuffered теперь обновляет только React Query кэш
	const onMoveBuffered = useCallback(
		({
			dragIds,
			parentId,
			index,
		}: {
			dragIds: string[];
			parentId: string | null;
			index: number;
		}) => {
			const movedKey = dragIds[0];
			const queryKey = ['configStructure-edit', meterType];

			// ✅ Мгновенно обновляем кэш React Query
			qc.setQueryData<IConfigType[]>(queryKey, (prev) =>
				moveInTree(prev ?? [], movedKey, parentId, index)
			);

			// Буфер для "Сохранить"
			setPendingMoves((prev) => {
				const rest = prev.filter((m) => m.childKey !== movedKey);
				return [...rest, { childKey: movedKey, parentKey: parentId, index }];
			});
		},
		[qc, meterType]
	);

	const { mutate: applyReorder } = useMutation({
		mutationFn: async () => {
			const last: Record<
				string,
				{ parentKey: string | null; childKey: string }
			> = {};
			for (const m of pendingMoves)
				last[m.childKey] = { parentKey: m.parentKey, childKey: m.childKey };
			const payload = Object.values(last);
			await reorderConfig(payload);
		},
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'reorderMeter',
				notificationProps: {
					title: 'Успешно',
					message: 'Порядок сохранен',
				},
			});
			setPendingMoves([]);
			qc.invalidateQueries({ queryKey: ['configStructure-edit', meterType] });
		},
		onError: (e: any) => {
			showErrorNotification({
				updateId: 'reorderMeter',
				notificationProps: {
					title: 'Ошибка',
					message: e.message ?? 'Не удалось сохранить порядок',
				},
			});
		},
	});

	const onReorder = () => {
		showLoadingNotification({
			notificationProps: {
				id: 'reorderMeter',
				title: 'Сохранение порядка',
				message: 'Пожалуйста, подождите...',
			},
		});
		applyReorder();
	};

	const onDiscard = () => {
		// ✅ Просто очищаем буфер — дерево вернётся к серверным данным
		setPendingMoves([]);
		qc.invalidateQueries({ queryKey: ['configStructure-edit', meterType] });
	};

	const { mutate: doDelete } = useMutation({
		mutationFn: (vars: { id: string }) => deleteStructure(vars.id),

		onMutate: async ({ id }) => {
			await qc.cancelQueries({ queryKey: ['configStructure-edit', meterType] });

			const key = ['configStructure-edit', meterType];
			const prev = qc.getQueryData<IConfigType[]>(key);

			// ✅ Только React Query кэш
			qc.setQueryData<IConfigType[]>(key, (old) => removeNode(old ?? [], id));

			// Подчистим буфер DnD
			setPendingMoves((arr) => arr.filter((m) => m.childKey !== id));

			return { prev };
		},

		onError: (e: any, _vars, ctx) => {
			if (ctx?.prev) {
				const key = ['configStructure-edit', meterType];
				qc.setQueryData<IConfigType[]>(key, ctx.prev);
			}
			showErrorNotification({
				updateId: 'deleteStructure',
				notificationProps: {
					title: 'Ошибка',
					message: e?.message ?? 'Не удалось удалить структуру',
				},
			});
		},

		onSuccess: () => {
			showSuccessNotification({
				updateId: 'deleteStructure',
				notificationProps: { title: 'Успешно', message: 'Структура удалена' },
			});
			qc.refetchQueries({
				queryKey: ['configStructure-edit', meterType],
				type: 'active',
			});
		},
	});

	const getNextSelectionAfterDelete = useCallback(
		(id: string, parentId: string | null): string | null => {
			if (parentId) return parentId;

			const roots = treeData; // ✅ Используем treeData вместо draftData
			if (!roots.length) return null;

			const idx = roots.findIndex((n) => n.key === id);
			if (idx === -1) return roots[0]?.key ?? null;
			if (roots.length === 1) return null;

			const next = roots[idx + 1];
			if (next) return next.key;

			return roots[0]?.key ?? null;
		},
		[treeData] // ✅ зависимость от treeData
	);

	const onActivate = (n: any) => {
		if (programmaticSelect.current) return;

		const key = n?.data?.key ?? null;
		if (!n.data.isGroup) return;
		if (!key) return;

		const pathNodes = findPathByKey(treeData, String(key)); // ✅ treeData
		const pathTitles = pathNodes.map((node) => node.title ?? '');
		const lastTitle = pathTitles[pathTitles.length - 1] ?? '';

		if (String(key) === queryParams.selectedStructure) return;

		setQueryParams({
			selectedStructure: String(key),
			selectedStructures: [],
			selectedStructureTitle: lastTitle,
			selectedStructurePath: pathTitles,
		});
	};

	const onDeleteNode = (id: string, parentId: string | null) => {
		const nextSelection = getNextSelectionAfterDelete(id, parentId);

		openConfirmModal({
			title: 'Удалить структуру?',
			children: 'Вы уверены, что хотите удалить структуру?',
			labels: { confirm: 'Удалить', cancel: 'Отмена' },
			confirmProps: { color: 'red' },
			onConfirm: () => {
				if (nextSelection) {
					const pathNodes = findPathByKey(treeData, String(nextSelection)); // ✅ treeData
					const pathTitles = pathNodes.map((node) => node.title ?? '');
					const lastTitle = pathTitles[pathTitles.length - 1] ?? '';

					setQueryParams({
						selectedStructure: String(nextSelection),
						selectedStructures: [],
						selectedStructureTitle: lastTitle,
						selectedStructurePath: pathTitles,
					});
				} else {
					setQueryParams({
						selectedStructure: '',
						selectedStructures: [],
						selectedStructureTitle: '',
						selectedStructurePath: [],
					});
				}

				doDelete({ id });
			},
		});
	};

	const onAddGroup = (parentKey: string | null) => {
		if (openCreateModal) return openCreateModal(parentKey, null, null);
	};

	const onEditGroup = (
		name: string | null,
		key: string,
		icon: string | null
	) => {
		openEditModal?.(name, key, icon);
	};

	if (isLoading) {
		return (
			<Center h={'calc(100vh - 180px)'}>
				<Loader size="md" />
			</Center>
		);
	}

	return (
		<Stack gap="xs">
			<Group gap="xs" mb="xs" wrap="nowrap">
				<TextInput
					placeholder="Поиск в дереве (≥2 символа)…"
					value={query}
					onChange={(e) => setQuery(e.currentTarget.value)}
					leftSection={<IconSearch size={16} />}
					rightSection={
						query ? (
							<ActionIcon
								size="sm"
								variant="subtle"
								onClick={() => setQuery('')}
								aria-label="Очистить"
							>
								<IconX size={14} />
							</ActionIcon>
						) : null
					}
					flex={1}
				/>
				<Tooltip label="Предыдущее совпадение (Shift+Enter)">
					<ActionIcon disabled={!matches.length} onClick={() => gotoMatch(-1)}>
						<IconArrowUp size={16} />
					</ActionIcon>
				</Tooltip>
				<Tooltip label="Следующее совпадение (Enter)">
					<ActionIcon disabled={!matches.length} onClick={() => gotoMatch(1)}>
						<IconArrowDown size={16} />
					</ActionIcon>
				</Tooltip>
			</Group>
			<Tree<IConfigType>
				ref={treeRef as any}
				// ✅ treeData вместо draftData
				data={treeData}
				idAccessor="key"
				childrenAccessor="children"
				openByDefault={false}
				height={Math.min(
					800,
					typeof window !== 'undefined' ? window.innerHeight - 320 : 600
				)}
				width="100%"
				rowHeight={32}
				indent={18}
				dndRootElement={typeof document !== 'undefined' ? document : null}
				selection={selectedKey ?? undefined}
				onActivate={onActivate}
				disableDrop={({ parentNode, dragNodes }) => {
					if (parentNode && dragNodes.some((d) => d.id === parentNode.id))
						return true;
					if (!parentNode || parentNode.isRoot)
						return !isEditable ? true : false;
					const p = parentNode.data as IConfigType;
					return !isEditable || !p.isGroup;
				}}
				onMove={onMoveBuffered}
			>
				{(p) => (
					<ConfigTreeRow
						{...p}
						width={width}
						selectedKey={queryParams.selectedStructure}
						onAddGroup={onAddGroup}
						onEditGroup={onEditGroup}
						onDeleteNode={onDeleteNode}
						// @ts-ignore
						__searchMatchSet={matchSet}
					/>
				)}
			</Tree>

			{isEditable && (
				<Stack gap="xs" mt="xs">
					<Menu shadow="md" width={240}>
						<Menu.Target>
							<Button
								leftSection={<IconPlus size={16} />}
								fullWidth
								variant="light"
							>
								Добавить объект
							</Button>
						</Menu.Target>
						<Menu.Dropdown>
							<Menu.Item
								leftSection={<IconFolder size={16} />}
								onClick={() => onAddGroup(null)}
							>
								Объект
							</Menu.Item>
						</Menu.Dropdown>
					</Menu>

					<Button onClick={onReorder} disabled={pendingMoves.length === 0}>
						Сохранить порядок
					</Button>

					{/* ✅ Опционально: кнопка "Отменить" */}
					{pendingMoves.length > 0 && (
						<Button variant="subtle" onClick={onDiscard}>
							Отменить изменения
						</Button>
					)}
				</Stack>
			)}
		</Stack>
	);
}
