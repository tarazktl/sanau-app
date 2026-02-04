'use client';

import '../lib/style.css';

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
import {
	useDebouncedValue,
	useHotkeys,
	useThrottledCallback,
} from '@mantine/hooks';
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

import {
	memo,
	startTransition,
	useCallback,
	useDeferredValue,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import type { NodeApi, TreeApi } from 'react-arborist';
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
} from '@/shared';

import {
	findNodeLocation,
	moveInTree,
	removeNode,
} from '../helpers/tree-utils';
import { buildFlatIndex, searchInIndex } from '../lib/search-index';
import type { IConfigType } from '../types/configuration-type';

import { ConfigTreeRow } from './ConfigTreeRow';
import { NoDragPreview } from './SimpleDragPreview';
import { StableCursor } from './StableCursor';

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

export const ConfigStructureTreeArborist = memo(
	function ConfigStructureTreeArborist({
		isEditable = false,
		openCreateModal,
		openEditModal,
		selectedKey = null,
		width = 600,
	}: Props) {
		const { meterType } = useParams();
		const qc = useQueryClient();

		const [queryParams, setQueryParams] = useQueryStates({
			selectedStructure: parseAsString.withDefault(''),
			selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
			selectedStructureTitle: parseAsString.withDefault(''),
			selectedStructurePath: parseAsArrayOf(parseAsString).withDefault([]),
		});

		// Стабильный queryKey — не пересоздаётся каждый рендер
		const queryKey = useMemo(
			() => ['configStructure-edit', meterType] as const,
			[meterType]
		);

		const { data, isLoading } = useQuery({
			queryKey,
			queryFn: () => getStructureList(meterType as TMeterType),
			staleTime: 120_000,
			structuralSharing: true, // Сохраняет referential identity неизменённых узлов
		});

		// useDeferredValue — React 18 concurrent rendering, UI не блокируется
		const treeData = useDeferredValue(data ?? []);

		const [pendingMoves, setPendingMoves] = useState<
			Array<{ childKey: string; parentKey: string | null; index: number }>
		>([]);

		const treeRef = useRef<TreeApi<IConfigType>>(null);
		const treeContainerRef = useRef<HTMLDivElement>(null);
		const programmaticSelect = useRef(false);

		// Refs для стабильных callbacks
		const treeDataRef = useRef(treeData);
		const queryParamsRef = useRef(queryParams);
		const setQueryParamsRef = useRef(setQueryParams);

		// Синхронизируем refs
		treeDataRef.current = treeData;
		queryParamsRef.current = queryParams;
		setQueryParamsRef.current = setQueryParams;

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

		const matchSet = useMemo(
			() => new Set(matches.map((m) => m.key)),
			[matches]
		);
		const [activeMatchIdx, setActiveMatchIdx] = useState(0);

		// Refs для gotoMatch
		const matchesRef = useRef(matches);
		const activeMatchIdxRef = useRef(activeMatchIdx);
		matchesRef.current = matches;
		activeMatchIdxRef.current = activeMatchIdx;

		useEffect(() => {
			if (!q || !treeRef.current || matches.length === 0) return;

			const api = treeRef.current;
			programmaticSelect.current = true;

			const toOpen = matches.slice(0, 50);
			for (let i = 0; i < toOpen.length; i++) api.openParents(toOpen[i].key);
			api.scrollTo(matches[0].key, 'smart');
			setActiveMatchIdx(0);

			queueMicrotask(() => {
				programmaticSelect.current = false;
			});
		}, [q, matches]);

		// Стабильный callback — не пересоздаётся
		const gotoMatch = useCallback((dir: 1 | -1) => {
			const currentMatches = matchesRef.current;
			if (!currentMatches.length || !treeRef.current) return;

			let idx = activeMatchIdxRef.current + dir;
			if (idx < 0) idx = currentMatches.length - 1;
			if (idx >= currentMatches.length) idx = 0;
			setActiveMatchIdx(idx);

			const m = currentMatches[idx];
			const api = treeRef.current;
			programmaticSelect.current = true;
			api.openParents(m.key);
			api.scrollTo(m.key, 'smart');
			api.select(m.key);
			queueMicrotask(() => {
				programmaticSelect.current = false;
			});
		}, []);

		useHotkeys([
			['Enter', () => gotoMatch(1)],
			['Shift+Enter', () => gotoMatch(-1)],
			['mod+f', (e) => e.preventDefault()],
			['F3', () => gotoMatch(1)],
			['Shift+F3', () => gotoMatch(-1)],
		]);

		// Ref для queryKey (стабильность в callbacks)
		const queryKeyRef = useRef(queryKey);
		queryKeyRef.current = queryKey;

		// Throttled onMove — 32ms (~30fps) вместо 16ms для стабильности
		const onMoveBuffered = useThrottledCallback(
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
				const currentData =
					qc.getQueryData<IConfigType[]>(queryKeyRef.current) ?? [];

				// Находим текущего родителя для определения типа перемещения
				const { parentKey: fromParentKey, index: fromIndex } = findNodeLocation(
					currentData,
					movedKey
				);
				const isMovingToNewGroup =
					fromParentKey !== parentId && parentId !== null;

				// Рассчитываем финальный индекс для сервера
				let finalIndex = index;
				if (isMovingToNewGroup) {
					// Перемещение в другую группу → позиция 0
					finalIndex = 0;
				} else if (
					fromParentKey === parentId &&
					fromIndex !== -1 &&
					fromIndex < index
				) {
					// Перемещение вниз в той же группе → корректируем индекс
					finalIndex = index - 1;
				}

				// startTransition — React 18, не блокирует UI
				startTransition(() => {
					qc.setQueryData<IConfigType[]>(queryKeyRef.current, (prev) =>
						// insertAtStart: true — при перемещении в другую группу вставляем на позицию 0
						moveInTree(prev ?? [], movedKey, parentId, index, true)
					);
				});

				setPendingMoves((prev) => {
					const rest = prev.filter((m) => m.childKey !== movedKey);
					return [
						...rest,
						{ childKey: movedKey, parentKey: parentId, index: finalIndex },
					];
				});
			},
			32 // ~30fps — более стабильно для больших деревьев
		);

		const { mutate: applyReorder } = useMutation({
			mutationFn: async () => {
				const last: Record<
					string,
					{ childKey: string; newParentKey: string | null; newOrder: number }
				> = {};
				for (const m of pendingMoves)
					last[m.childKey] = {
						childKey: m.childKey,
						newParentKey: m.parentKey,
						newOrder: m.index,
					};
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
				// Данные уже актуальны в кэше — просто refetch для синхронизации с сервером
				qc.invalidateQueries({ queryKey: queryKeyRef.current });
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

		const onReorder = useCallback(() => {
			showLoadingNotification({
				notificationProps: {
					id: 'reorderMeter',
					title: 'Сохранение порядка',
					message: 'Пожалуйста, подождите...',
				},
			});
			applyReorder();
		}, [applyReorder]);

		const onDiscard = useCallback(() => {
			setPendingMoves([]);
			qc.invalidateQueries({ queryKey: queryKeyRef.current });
		}, [qc]);

		const { mutate: doDelete } = useMutation({
			mutationFn: (vars: { id: string }) => deleteStructure(vars.id),

			onMutate: async ({ id }) => {
				// Отменяем pending запросы
				await qc.cancelQueries({ queryKey: queryKeyRef.current });

				const prev = qc.getQueryData<IConfigType[]>(queryKeyRef.current);

				// Optimistic update
				qc.setQueryData<IConfigType[]>(queryKeyRef.current, (old) =>
					removeNode(old ?? [], id)
				);

				// Подчистим буфер DnD
				setPendingMoves((arr) => arr.filter((m) => m.childKey !== id));

				return { prev };
			},

			onError: (e: any, _vars, ctx) => {
				// Rollback при ошибке
				if (ctx?.prev) {
					qc.setQueryData<IConfigType[]>(queryKeyRef.current, ctx.prev);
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
				// Не делаем refetch — optimistic update уже применён
				// Если нужна синхронизация с сервером — раскомментировать:
				// qc.invalidateQueries({ queryKey: queryKeyRef.current });
			},
		});

		// Стабильный callback через ref
		const getNextSelectionAfterDelete = useCallback(
			(id: string, parentId: string | null): string | null => {
				if (parentId) return parentId;

				const roots = treeDataRef.current;
				if (!roots.length) return null;

				const idx = roots.findIndex((n) => n.key === id);
				if (idx === -1) return roots[0]?.key ?? null;
				if (roots.length === 1) return null;

				return roots[idx + 1]?.key ?? roots[0]?.key ?? null;
			},
			[]
		);

		// Стабильный callback
		const onActivate = useCallback((n: any) => {
			if (programmaticSelect.current) return;

			const key = n?.data?.key ?? null;
			if (!n.data.isGroup || !key) return;

			const keyStr = String(key);
			if (keyStr === queryParamsRef.current.selectedStructure) return;

			const pathNodes = findPathByKey(treeDataRef.current, keyStr);
			const pathTitles = pathNodes.map((node) => node.title ?? '');
			const lastTitle = pathTitles[pathTitles.length - 1] ?? '';

			setQueryParamsRef.current({
				selectedStructure: keyStr,
				selectedStructures: [],
				selectedStructureTitle: lastTitle,
				selectedStructurePath: pathTitles,
			});
		}, []);

		// Ref для doDelete
		const doDeleteRef = useRef(doDelete);
		doDeleteRef.current = doDelete;

		// Стабильный callback
		const onDeleteNode = useCallback(
			(id: string, parentId: string | null) => {
				const nextSelection = getNextSelectionAfterDelete(id, parentId);

				openConfirmModal({
					title: 'Удалить структуру?',
					children: 'Вы уверены, что хотите удалить структуру?',
					labels: { confirm: 'Удалить', cancel: 'Отмена' },
					confirmProps: { color: 'red' },
					onConfirm: () => {
						if (nextSelection) {
							const pathNodes = findPathByKey(
								treeDataRef.current,
								String(nextSelection)
							);
							const pathTitles = pathNodes.map((node) => node.title ?? '');
							const lastTitle = pathTitles[pathTitles.length - 1] ?? '';

							setQueryParamsRef.current({
								selectedStructure: String(nextSelection),
								selectedStructures: [],
								selectedStructureTitle: lastTitle,
								selectedStructurePath: pathTitles,
							});
						} else {
							setQueryParamsRef.current({
								selectedStructure: '',
								selectedStructures: [],
								selectedStructureTitle: '',
								selectedStructurePath: [],
							});
						}

						doDeleteRef.current({ id });
					},
				});
			},
			[getNextSelectionAfterDelete]
		);

		const onAddGroup = useCallback(
			(parentKey: string | null) => {
				if (openCreateModal) return openCreateModal(parentKey, null, null);
			},
			[openCreateModal]
		);

		const onEditGroup = useCallback(
			(name: string | null, key: string, icon: string | null) => {
				openEditModal?.(name, key, icon);
			},
			[openEditModal]
		);

		// Максимальная глубина для DnD (0 = root, 1 = первый уровень вложенности)
		const MAX_DND_DEPTH = 2;

		// Кеш для disableDrop — избегаем повторных вычислений
		const disableDropCache = useRef<WeakMap<object, boolean>>(new WeakMap());
		const lastDragNodeId = useRef<string | null>(null);

		const disableDrop = useCallback(
			({
				parentNode,
				dragNodes,
			}: {
				parentNode: NodeApi<IConfigType> | null;
				dragNodes: NodeApi<IConfigType>[];
			}) => {
				// Быстрый ранний выход
				if (!isEditable) return true;

				// Сброс кеша при смене dragged node
				const currentDragId = dragNodes[0]?.id ?? null;
				if (currentDragId !== lastDragNodeId.current) {
					disableDropCache.current = new WeakMap();
					lastDragNodeId.current = currentDragId;
				}

				// Root drop разрешён
				if (!parentNode || parentNode.isRoot) return false;

				// Проверка кеша
				if (disableDropCache.current.has(parentNode)) {
					return disableDropCache.current.get(parentNode)!;
				}

				// Ограничение глубины — главная оптимизация для 20k элементов
				// level=0 это root, level=1 первые дети и т.д.
				if (parentNode.level >= MAX_DND_DEPTH) {
					disableDropCache.current.set(parentNode, true);
					return true;
				}

				// Нельзя drop в себя
				const isSelf = dragNodes.some((d) => d.id === parentNode.id);
				if (isSelf) {
					disableDropCache.current.set(parentNode, true);
					return true;
				}

				// Только в группы
				const result = !parentNode.data.isGroup;
				disableDropCache.current.set(parentNode, result);
				return result;
			},
			[isEditable]
		);

		const selectedStructure = queryParams.selectedStructure;

		// renderRow пересоздаётся при изменении selectedStructure/matchSet
		// Это ОК — виртуализация рендерит только ~20-30 видимых строк
		const renderRow = useCallback(
			(p: any) => (
				<ConfigTreeRow
					{...p}
					selectedKey={selectedStructure}
					onAddGroup={onAddGroup}
					onEditGroup={onEditGroup}
					onDeleteNode={onDeleteNode}
					isMatch={matchSet.has(p.node.data.key)}
				/>
			),
			[selectedStructure, matchSet, onAddGroup, onEditGroup, onDeleteNode]
		);

		const [treeHeight] = useState(() =>
			Math.min(
				800,
				typeof window !== 'undefined' ? window.innerHeight - 320 : 600
			)
		);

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
						<ActionIcon
							disabled={!matches.length}
							onClick={() => gotoMatch(-1)}
						>
							<IconArrowUp size={16} />
						</ActionIcon>
					</Tooltip>
					<Tooltip label="Следующее совпадение (Enter)">
						<ActionIcon disabled={!matches.length} onClick={() => gotoMatch(1)}>
							<IconArrowDown size={16} />
						</ActionIcon>
					</Tooltip>
				</Group>
				<div ref={treeContainerRef} className="tree-container">
					<Tree<IConfigType>
						ref={treeRef as any}
						data={treeData}
						idAccessor="key"
						childrenAccessor="children"
						openByDefault={false}
						height={treeHeight}
						width="100%"
						rowHeight={32}
						indent={18}
						overscanCount={3}
						dndRootElement={typeof document !== 'undefined' ? document : null}
						selection={selectedKey ?? undefined}
						onActivate={onActivate}
						disableDrop={disableDrop}
						// disableDrag={(node) => {
						// 	const d = node as unknown as NodeApi<IConfigType>;
						// 	return !d.data?.isGroup || (d.level ?? 0) > MAX_DND_DEPTH;
						// }}
						onMove={onMoveBuffered}
						renderCursor={StableCursor}
						renderDragPreview={NoDragPreview}
					>
						{renderRow}
					</Tree>
				</div>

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
);
