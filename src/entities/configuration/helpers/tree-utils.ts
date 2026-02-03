// entities/configuration/helpers/tree-utils.ts

export type Keyed = { key: string };
export type TreeNode<T extends Keyed> = T & { children?: Array<TreeNode<T>> };

/**
 * Добавляет ребёнка к родителю или в корень
 * Оптимизировано: копирует только изменённую ветку
 */
export function addChild<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	parentKey: string | null,
	child: TreeNode<T>
): Array<TreeNode<T>> {
	if (parentKey === null) return [...nodes, child];

	let changed = false;
	const result = nodes.map((n) => {
		if (n.key === parentKey) {
			changed = true;
			return { ...n, children: [...(n.children ?? []), child] };
		}
		if (n.children?.length) {
			const newChildren = addChild(n.children, parentKey, child);
			if (newChildren !== n.children) {
				changed = true;
				return { ...n, children: newChildren };
			}
		}
		return n;
	});

	return changed ? result : nodes;
}

/**
 * Обновляет поле по ключу
 * Оптимизировано: копирует только изменённую ветку
 */
export function updateTitle<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	key: string,
	titleField: keyof T,
	newTitle: string
): Array<TreeNode<T>> {
	let changed = false;
	const result = nodes.map((n) => {
		if (n.key === key) {
			changed = true;
			return { ...n, [titleField]: newTitle } as TreeNode<T>;
		}
		if (n.children?.length) {
			const newChildren = updateTitle(n.children, key, titleField, newTitle);
			if (newChildren !== n.children) {
				changed = true;
				return { ...n, children: newChildren };
			}
		}
		return n;
	});

	return changed ? result : nodes;
}

/**
 * Удаляет узел по ключу
 * Оптимизировано: копирует только изменённую ветку
 */
export function removeNode<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	key: string
): Array<TreeNode<T>> {
	let changed = false;

	const result = nodes.reduce<Array<TreeNode<T>>>((acc, n) => {
		if (n.key === key) {
			changed = true;
			return acc; // пропускаем удаляемый узел
		}

		if (n.children?.length) {
			const newChildren = removeNode(n.children, key);
			if (newChildren !== n.children) {
				changed = true;
				acc.push({ ...n, children: newChildren });
				return acc;
			}
		}

		acc.push(n);
		return acc;
	}, []);

	return changed ? result : nodes;
}

/**
 * Перемещает узел в новое место
 * Оптимизировано для минимального копирования
 *
 * ВАЖНО: react-arborist даёт индекс в исходном массиве.
 * Если элемент перемещается вниз в том же родителе,
 * нужно скорректировать индекс (-1).
 *
 * @param insertAtStart - если true, при перемещении в ДРУГУЮ группу вставляем на позицию 0
 */
export function moveInTree<T extends Keyed>(
	tree: Array<TreeNode<T>>,
	dragKey: string,
	toParentKey: string | null,
	toIndex: number,
	insertAtStart: boolean = false
): Array<TreeNode<T>> {
	// Находим текущего родителя и позицию элемента
	const { parentKey: fromParentKey, index: fromIndex } = findNodeLocation(tree, dragKey);

	const { without, extracted } = extractNode(tree, dragKey);
	if (!extracted) return tree; // узел не найден — без изменений

	// Определяем финальный индекс
	let adjustedIndex = toIndex;

	// Если перемещаем в ДРУГУЮ группу и insertAtStart = true — вставляем на 0
	if (insertAtStart && fromParentKey !== toParentKey && toParentKey !== null) {
		adjustedIndex = 0;
	}
	// Корректируем индекс если перемещаем вниз в том же родителе
	else if (fromParentKey === toParentKey && fromIndex !== -1 && fromIndex < toIndex) {
		adjustedIndex = toIndex - 1;
	}

	if (toParentKey === null) {
		// Вставка в корень
		const idx = clamp(adjustedIndex, 0, without.length);
		const result = [...without];
		result.splice(idx, 0, extracted);
		return result;
	}

	return insertInto(without, toParentKey, extracted, adjustedIndex);
}

/**
 * Находит родителя и индекс узла в дереве
 */
export function findNodeLocation<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	key: string,
	parentKey: string | null = null
): { parentKey: string | null; index: number } {
	for (let i = 0; i < nodes.length; i++) {
		if (nodes[i].key === key) {
			return { parentKey, index: i };
		}
		if (nodes[i].children?.length) {
			const result = findNodeLocation(nodes[i].children!, key, nodes[i].key);
			if (result.index !== -1) {
				return result;
			}
		}
	}
	return { parentKey: null, index: -1 };
}

/**
 * Извлекает узел из дерева
 * @returns дерево без узла + извлечённый узел
 */
function extractNode<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	key: string
): { without: Array<TreeNode<T>>; extracted?: TreeNode<T> } {
	let extracted: TreeNode<T> | undefined;

	const without = nodes.reduce<Array<TreeNode<T>>>((acc, n) => {
		if (n.key === key) {
			extracted = n;
			return acc;
		}

		if (n.children?.length && !extracted) {
			const result = extractNode(n.children, key);
			if (result.extracted) {
				extracted = result.extracted;
				acc.push(
					result.without.length > 0
						? { ...n, children: result.without }
						: { ...n, children: [] }
				);
				return acc;
			}
		}

		acc.push(n);
		return acc;
	}, []);

	return { without, extracted };
}

/**
 * Вставляет узел в указанного родителя по индексу
 * Оптимизировано: early return после вставки
 */
function insertInto<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	parentKey: string,
	node: TreeNode<T>,
	index: number
): Array<TreeNode<T>> {
	let inserted = false;

	const result = nodes.map((n) => {
		if (inserted) return n; // уже вставили — пропускаем остальных

		if (n.key === parentKey) {
			inserted = true;
			const kids = n.children ? [...n.children] : [];
			kids.splice(clamp(index, 0, kids.length), 0, node);
			return { ...n, children: kids };
		}

		if (n.children?.length) {
			const newChildren = insertInto(n.children, parentKey, node, index);
			if (newChildren !== n.children) {
				inserted = true;
				return { ...n, children: newChildren };
			}
		}

		return n;
	});

	return inserted ? result : nodes;
}

const clamp = (v: number, min: number, max: number) =>
	Math.max(min, Math.min(max, v));
