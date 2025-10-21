// entities/configuration/lib/tree-utils.ts
export type Keyed = { key: string };
export type TreeNode<T extends Keyed> = T & { children?: Array<TreeNode<T>> };

export function addChild<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	parentKey: string | null,
	child: TreeNode<T>
): Array<TreeNode<T>> {
	if (parentKey === null) return [...nodes, child];
	return nodes.map((n) =>
		n.key === parentKey
			? { ...n, children: [...(n.children ?? []), child] }
			: n.children
				? { ...n, children: addChild(n.children, parentKey, child) }
				: n
	);
}

export function updateTitle<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	key: string,
	titleField: keyof T,
	newTitle: string
): Array<TreeNode<T>> {
	return nodes.map((n) =>
		n.key === key
			? ({ ...n, [titleField]: newTitle } as any)
			: n.children
				? { ...n, children: updateTitle(n.children, key, titleField, newTitle) }
				: n
	);
}

// export function removeNode<T extends Keyed>(
// 	nodes: Array<TreeNode<T>>,
// 	key: string
// ): Array<TreeNode<T>> {
// 	const walk = (arr: Array<TreeNode<T>>): Array<TreeNode<T>> =>
// 		arr
// 			.filter((n) => n.key !== key)
// 			.map((n) =>
// 				n.children?.length ? { ...n, children: walk(n.children) } : n
// 			);
// 	return walk(nodes);
// }

export function moveInTree<T extends Keyed>(
	tree: Array<TreeNode<T>>,
	dragKey: string,
	toParentKey: string | null,
	toIndex: number
): Array<TreeNode<T>> {
	const { without, extracted } = extractNode(tree, dragKey);
	if (!extracted) return tree;

	if (toParentKey == null) {
		const root = [...without];
		root.splice(clamp(toIndex, 0, root.length), 0, extracted);
		return root;
	}
	return insertInto(without, toParentKey, extracted, toIndex);
}

function extractNode<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	key: string
): { without: Array<TreeNode<T>>; extracted?: TreeNode<T> } {
	let found: TreeNode<T> | undefined;
	const walk = (arr: Array<TreeNode<T>>): Array<TreeNode<T>> =>
		arr.reduce<Array<TreeNode<T>>>((acc, n) => {
			if (n.key === key) {
				found = n;
				return acc;
			}
			const kids = n.children?.length ? walk(n.children) : n.children;
			acc.push(kids ? ({ ...n, children: kids } as any) : n);
			return acc;
		}, []);
	return { without: walk(nodes), extracted: found };
}

function insertInto<T extends Keyed>(
	nodes: Array<TreeNode<T>>,
	parentKey: string,
	node: TreeNode<T>,
	index: number
): Array<TreeNode<T>> {
	return nodes.map((n) => {
		if (n.key === parentKey) {
			const kids = n.children ? [...n.children] : [];
			kids.splice(clamp(index, 0, kids.length), 0, node);
			return { ...n, children: kids };
		}
		if (n.children?.length) {
			return { ...n, children: insertInto(n.children, parentKey, node, index) };
		}
		return n;
	});
}

const clamp = (v: number, min: number, max: number) =>
	Math.max(min, Math.min(max, v));


export function removeNode<T extends { key: string }>(
    nodes: Array<T & { children?: any[] }>,
    key: string
  ): Array<T & { children?: any[] }> {
    const walk = (arr: any[]): any[] =>
      arr
        .filter((n) => n.key !== key)
        .map((n) => (n.children?.length ? { ...n, children: walk(n.children) } : n));
    return walk(nodes);
  }