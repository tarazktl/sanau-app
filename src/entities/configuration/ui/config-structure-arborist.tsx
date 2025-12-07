// entities/configuration/ui/config-structure-arborist.tsx
'use client';

import {
	ActionIcon,
	Button,
	Center,
	Group,
	Loader,
	Menu,
	Paper,
	ScrollAreaAutosize,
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
import { parseAsString, useQueryStates } from 'nuqs';
import { parseAsArrayOf } from 'nuqs';

import { useParams } from 'next/navigation';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TreeApi } from 'react-arborist';
import { Tree } from 'react-arborist';

import {
	addStructure,
	deleteStructure,
	getStructureList,
	reorderConfig,
	updateStructure,
	/*, deleteStructure*/
} from '@/entities/configuration/api/configuration-api';

import {
	TMeterType,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { useCreateQueryParam } from '@/shared';

import { moveInTree } from '../helpers/move-in-tree';
import { removeNode } from '../helpers/tree-utils';
import { buildFlatIndex, searchInIndex } from '../lib/search-index';
import { useConfigTreeRefresh } from '../lib/use-config-tree-refresh';
import type { IConfigType } from '../types/configuration-type';

import { ConfigTreeRow } from './ConfigTreeRow';

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

// entities/configuration/ui/config-structure-arborist.tsx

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
	console.log('selectedKey', selectedKey);
	const { meterType } = useParams();
	const qc = useQueryClient();
	//const treeRef = useRef<TreeApi<IConfigType>>(null);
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
		// select: (data) => data.map((item) => ({
		// 	...item,
		// 	children: item.children.map((child) => ({
		// 		...child,
		// 		children: child.children.map((grandchild) => ({
		// 			...grandchild,
		// 		})),
		// 	})),
		// })),
	});
	// const { data, isLoading } = useQuery({
	// 	queryKey: ['configStructure-edit', meterType],
	// 	queryFn: () => getStructureList(meterType as TMeterType),
	// });

	// Данные дерева как есть (никаких адаптеров не нужно)
	//const treeData = useMemo<IConfigType[]>(() => data ?? [], [data]);

	// ===== Drag&Drop: копим изменения и отправляем "Сохранить"
	// const [pendingMoves, setPendingMoves] = useState<
	// 	Array<{ childKey: string; parentKey: string | null; index: number }>
	// >([]);

	// const onMoveBuffered = useCallback(
	// 	({
	// 		dragIds,
	// 		parentId,
	// 		index,
	// 	}: {
	// 		dragIds: string[];
	// 		parentId: string | null;
	// 		index: number;
	// 	}) => {
	// 		const movedKey = dragIds[0];
	// 		// запрещаем no-op внутри одного и того же родителя на ту же позицию/сразу под себя — Arborist уже даёт адекватный индекс,
	// 		// но на всякий случай можно нормализовать.
	// 		setPendingMoves((prev) => {
	// 			const rest = prev.filter((m) => m.childKey !== movedKey);
	// 			return [...rest, { childKey: movedKey, parentKey: parentId, index }];
	// 		});
	// 	},
	// 	[]
	// );

	// const { mutate: applyReorder, isPending: isSavingOrder } = useMutation({
	// 	mutationFn: async () => {
	// 		showLoadingNotification({ notificationProps: { id: 'reorderMeter' } });

	// 		// превратим buffered в твой формат (parentKey, childKey). index можно передать, если бэк поддерживает.
	// 		const compact: Array<{ parentKey: string | null; childKey: string }> = [];
	// 		const map: Record<
	// 			string,
	// 			{ parentKey: string | null; childKey: string }
	// 		> = {};
	// 		for (const m of pendingMoves)
	// 			map[m.childKey] = { parentKey: m.parentKey, childKey: m.childKey };
	// 		for (const v of Object.values(map)) compact.push(v);

	// 		await reorderConfig(compact);
	// 	},
	// 	onSuccess: () => {
	// 		showSuccessNotification({
	// 			updateId: 'reorderMeter',
	// 			notificationProps: {
	// 				title: 'Успешно',
	// 				message: 'Структура успешно изменена',
	// 			},
	// 		});
	// 		setPendingMoves([]);
	// 		qc.invalidateQueries({ queryKey: ['configStructure-edit', meterType] });
	// 	},
	// 	onError: (e: any) =>
	// 		showErrorNotification({
	// 			updateId: 'reorderMeter',
	// 			notificationProps: {
	// 				title: 'Ошибка',
	// 				message: e?.message ?? 'Не удалось изменить структуру',
	// 			},
	// 		}),
	// });

	// ===== Выбор узла — синхронизируем в query (как у тебя было)
	//

	// ===== Действия из строки
	const onAddGroup = (parentKey: string | null) => {
		if (openCreateModal) return openCreateModal(parentKey, null, null);
		// или прямой create тут (как в твоей модалке) — но лучше модалкой, чтобы одинаковая UX
	};
	const onEditGroup = (
		name: string | null,
		key: string,
		icon: string | null
	) => {
		openEditModal?.(name, key, icon);
	};
	// const onDeleteNode = (key: string) => {
	// 	// сделай deleteStructure и тут дерни мутатор с invalidate на ['configStructure-edit', meterType]
	// 	// оставил заглушкой, чтобы не разрастать ответ
	// 	// deleteStructure(key) -> qc.invalidateQueries(...)
	// };

	const { mutate: doDelete } = useMutation({
		mutationFn: (vars: { id: string }) => deleteStructure(vars.id),

		// === оптимистика
		onMutate: async ({ id }) => {
			await qc.cancelQueries({ queryKey: ['configStructure-edit', meterType] });

			const key = ['configStructure-edit', meterType];
			const prev = qc.getQueryData<IConfigType[]>(key);

			// 1) кэш React Query — мгновенно убираем узел
			qc.setQueryData<IConfigType[]>(key, (old) => removeNode(old ?? [], id));

			// 2) локальный draft — тоже сразу
			setDraftData((d) => removeNode(d, id));

			// 3) подчистим буфер DnD
			setPendingMoves((arr) => arr.filter((m) => m.childKey !== id));

			return { prev }; // для отката при ошибке
		},

		onError: (e: any, _vars, ctx) => {
			// откат
			if (ctx?.prev) {
				const key = ['configStructure-edit', meterType];
				qc.setQueryData<IConfigType[]>(key, ctx.prev);
				setDraftData(ctx.prev);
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
			// мягкий рефетч в фоне
			qc.refetchQueries({
				queryKey: ['configStructure-edit', meterType],
				type: 'active',
			});
		},
	});

	// const onDeleteNode = (id: string, parentId: string | null) => {
	// 	openConfirmModal({
	// 		title: 'Удалить структуру?',
	// 		children: 'Вы уверены, что хотите удалить структуру?',
	// 		labels: { confirm: 'Удалить', cancel: 'Отмена' },
	// 		confirmProps: { color: 'red' },
	// 		onConfirm: () => {
	// 			// визуально переключим выбор на родителя (и не триггерим onActivate)
	// 			if (parentId && treeRef.current) {
	// 				const api = treeRef.current;
	// 				programmaticSelect.current = true;
	// 				api.openParents(parentId);
	// 				api.scrollTo(parentId, 'smart');
	// 				api.select(parentId);
	// 				queueMicrotask(() => {
	// 					programmaticSelect.current = false;
	// 				});
	// 			}
	// 			// вызов мутации (включит оптимистику)
	// 			doDelete({ id });
	// 		},
	// 	});
	// };

	// Вычисляем, на какой узел перейти после удаления

	// внутри компонента
	const programmaticSelect = useRef(false);

	// 2) держим локальный “черновик”
	const [draftData, setDraftData] = useState<IConfigType[]>([]);
	useEffect(() => {
		if (data) {
			setDraftData(data as IConfigType[]);
		}

		// если пришли свежие данные с сервера — принимаем их, но только когда не в процессе клиента
	}, [data]);

	console.log('draftData', draftData);

	// 3) буфер “изменённых перемещений”
	const [pendingMoves, setPendingMoves] = useState<
		Array<{ childKey: string; parentKey: string | null; index: number }>
	>([]);

	const treeRef = useRef<TreeApi<IConfigType>>(null);

	const refresh = useConfigTreeRefresh();

	const [query, setQuery] = useState('');

	const [q] = useDebouncedValue(query, 150); // debounce, чтобы не дёргать поиски слишком часто
	const { flat, buckets } = useMemo(
		() => buildFlatIndex<IConfigType>(draftData),
		[draftData]
	);
	const matches = useMemo(
		() => searchInIndex<IConfigType>(q, flat, buckets, 6000),
		[q, flat, buckets]
	);

	// подсветка/навигация по совпадениям
	const matchSet = useMemo(() => new Set(matches.map((m) => m.key)), [matches]);
	const [activeMatchIdx, setActiveMatchIdx] = useState(0);

	// раскрываем родителей первых N совпадений, чтобы сразу показать результаты
	useEffect(() => {
		if (!q || !treeRef.current) return;
		if (matches.length === 0) return;

		const api = treeRef.current;
		programmaticSelect.current = true;

		for (const m of matches.slice(0, 50)) api.openParents(m.key);
		api.scrollTo(matches[0].key, 'smart');
		//api.select(matches[0].key);
		setActiveMatchIdx(0);

		queueMicrotask(() => {
			programmaticSelect.current = false;
		});
	}, [q]); // только строка поиска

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
		[
			'mod+f',
			(e) => {
				e.preventDefault(); /* можно фокус на инпут */
			},
		],
		['F3', () => gotoMatch(1)],
		['Shift+F3', () => gotoMatch(-1)],
	]);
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

			// визуально обновляем дерево обновлением контролируемых данных
			setDraftData((prev) => moveInTree(prev, movedKey, parentId, index));

			// буфер для "Сохранить"
			setPendingMoves((prev) => {
				const rest = prev.filter((m) => m.childKey !== movedKey);
				return [...rest, { childKey: movedKey, parentKey: parentId, index }];
			});

			// refresh({
			// 	type: 'move',
			// 	childKey: movedKey,
			// 	parentKey: parentId,
			// 	index,
			// 	selectId: movedKey,
			// });
		},
		[]
	);

	//   const onMoveBuffered = useCallback(({ dragIds, parentId, index }) => {
	//     const movedKey = dragIds[0];
	//     // локальный драфт если используешь — тоже обнови:
	//     setDraftData(prev => moveInTree(prev, movedKey, parentId, index));
	//     // и сразу патч кэша React Query:
	//     // кнопку "Сохранить" может слать на бэк, но UI уже обновлён
	//   }, []);

	// 4) кнопка “Сохранить”
	const { mutate: applyReorder } = useMutation({
		mutationFn: async () => {
			// сводим к последнему состоянию для каждого childKey
			const last: Record<
				string,
				{ parentKey: string | null; childKey: string }
			> = {};
			for (const m of pendingMoves)
				last[m.childKey] = { parentKey: m.parentKey, childKey: m.childKey };
			const payload = Object.values(last); // [{parentKey, childKey}, ...]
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
			qc.invalidateQueries({ queryKey: ['configStructure-edit', meterType] }); // подтянем с бэка эталон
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

	// 5) “Отменить изменения” (если хочешь)
	const onDiscard = () => {
		setDraftData(data ?? []);
		setPendingMoves([]);
	};

	const getNextSelectionAfterDelete = useCallback(
		(id: string, parentId: string | null): string | null => {
			// 1) Если есть родитель — по требованиям всегда фокус на него
			if (parentId) return parentId;

			// 2) Удаляем корневую группу
			const roots = draftData;
			if (!roots.length) return null;

			const idx = roots.findIndex((n) => n.key === id);

			// Если не нашли — просто оставим первый
			if (idx === -1) {
				return roots[0]?.key ?? null;
			}

			// Если это единственный элемент на корне — после удаления дерево пустое
			if (roots.length === 1) {
				return null;
			}

			// Пытаемся взять следующий по списку
			const next = roots[idx + 1];
			if (next) return next.key;

			// Если это был последний — берём первый
			return roots[0]?.key ?? null;
		},
		[draftData]
	);

	// const onActivate = (n: any) => {
	// 	if (programmaticSelect.current) return; // <-- не реагируем на свою же селекцию
	// 	const key = n?.data?.key ?? null;
	// 	if (!key) return;
	// 	// 	setQueryParam('selectedStructure', String(key), ['selectedStructures']);
	// 	setQueryParams({
	// 		selectedStructure: String(key),
	// 		selectedStructures: [String(key)],
	// 	});
	// };

	const onActivate = (n: any) => {
		if (programmaticSelect.current) return;

		const key = n?.data?.key ?? null;

		if (!n.data.isGroup) return;

		if (!key) return;

		const pathNodes = findPathByKey(draftData, String(key));
		const pathTitles = pathNodes.map((node) => node.title ?? '');
		const lastTitle = pathTitles[pathTitles.length - 1] ?? '';

		setQueryParams({
			selectedStructure: String(key),
			selectedStructures: [],
			selectedStructureTitle: lastTitle,
			selectedStructurePath: pathTitles,
		});
	};

	// const onDeleteNode = (id: string, parentId: string | null) => {
	// 	const nextSelection = getNextSelectionAfterDelete(id, parentId);

	// 	openConfirmModal({
	// 		title: 'Удалить структуру?',
	// 		children: 'Вы уверены, что хотите удалить структуру?',
	// 		labels: { confirm: 'Удалить', cancel: 'Отмена' },
	// 		confirmProps: { color: 'red' },
	// 		onConfirm: () => {
	// 			// 1) Обновляем selectedStructure в урле — это источник правды для selection
	// 			if (nextSelection) {
	// 				// setQueryParam('selectedStructure', String(nextSelection), [
	// 				// 	'selectedStructures',
	// 				// ]);
	// 				setQueryParams({
	// 					selectedStructure: String(nextSelection),
	// 					selectedStructures: [String(nextSelection)],
	// 				});
	// 			} else {
	// 				// Если дерева не осталось – очищаем выбор
	// 				//setQueryParam('selectedStructure', '', ['selectedStructures']);
	// 				setQueryParams({ selectedStructure: '', selectedStructures: [] });
	// 			}

	// 			// 2) Запускаем удаление (оптимистическое)
	// 			doDelete({ id });
	// 		},
	// 	});
	// };

	const onDeleteNode = (id: string, parentId: string | null) => {
		const nextSelection = getNextSelectionAfterDelete(id, parentId);

		openConfirmModal({
			title: 'Удалить структуру?',
			children: 'Вы уверены, что хотите удалить структуру?',
			labels: { confirm: 'Удалить', cancel: 'Отмена' },
			confirmProps: { color: 'red' },
			onConfirm: () => {
				if (nextSelection) {
					const pathNodes = findPathByKey(draftData, String(nextSelection));
					const pathTitles = pathNodes.map((node) => node.title ?? '');
					const lastTitle = pathTitles[pathTitles.length - 1] ?? '';

					setQueryParams({
						selectedStructure: String(nextSelection),
						selectedStructures: [],
						selectedStructureTitle: lastTitle,
						selectedStructurePath: pathTitles,
					});
				} else {
					// дерево пустое – очищаем всё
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

	if (isLoading) {
		return (
			<Center h={'calc(100vh - 180px)'}>
				<Loader size="md" />
			</Center>
		);
	}

	return (
		<Stack gap="xs">
			{/* <Paper withBorder radius="md" p="xs"> */}
			{/* <ScrollAreaAutosize
					h="calc(100vh - 220px)"
					scrollbarSize={10}
					scrollHideDelay={0}
					offsetScrollbars
				> */}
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
				{/* <div style={{ minWidth: 110, textAlign: 'right', opacity: 0.75 }}>
					{matches.length
						? `${activeMatchIdx + 1}/${matches.length}`
						: '0 результатов'}
				</div> */}
			</Group>
			<Tree<IConfigType>
				ref={treeRef as any}
				// data={treeData}
				data={draftData}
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
					// запретить дроп внутрь себя/потомка
					if (parentNode && dragNodes.some((d) => d.id === parentNode.id))
						return true;
					// корень разрешаем
					if (!parentNode || parentNode.isRoot)
						return !isEditable ? true : false;
					// дроп только в группы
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
						// передадим сет совпадений для подсветки (см. ниже)
						// @ts-ignore
						__searchMatchSet={matchSet}
					/>
				)}
			</Tree>
			{/* </ScrollAreaAutosize> */}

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
				</Stack>
			)}
			{/* </Paper> */}
		</Stack>
	);
}
