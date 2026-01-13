// ✅ БАЗА: любой узел обязан иметь key
type Keyed = { key: string };

// ✅ Дерево поверх Keyed: children рекурсивно того же TreeNode<T>
//export type TreeNode<T extends Keyed> = T & { children?: Array<TreeNode<T>> };

// === helpers/move-in-tree.ts ===
// export function moveInTree<T extends Keyed>(
// 	tree: Array<TreeNode<T>>,
// 	dragKey: string,
// 	toParentKey: string | null,
// 	toIndex: number
// ): Array<TreeNode<T>> {
// 	const { without, extracted } = extractNode(tree, dragKey);
// 	if (!extracted) return tree;

// 	if (toParentKey == null) {
// 		const root = [...without];
// 		root.splice(clamp(toIndex, 0, root.length), 0, extracted);
// 		return root;
// 	}
// 	return insertInto(without, toParentKey, extracted, toIndex);
// }

// function extractNode<T extends Keyed>(
// 	nodes: Array<TreeNode<T>>,
// 	key: string
// ): { without: Array<TreeNode<T>>; extracted?: TreeNode<T> } {
// 	let found: TreeNode<T> | undefined;

// 	const walk = (arr: Array<TreeNode<T>>): Array<TreeNode<T>> =>
// 		arr.reduce<Array<TreeNode<T>>>((acc, n) => {
// 			if (n.key === key) {
// 				found = n;
// 				return acc; // убираем этот узел
// 			}
// 			const kids = n.children ? walk(n.children) : undefined;
// 			acc.push(kids ? { ...(n as T), children: kids } : n);
// 			return acc;
// 		}, []);

// 	const without = walk(nodes);
// 	return { without, extracted: found };
// }

// function insertInto<T extends Keyed>(
// 	nodes: Array<TreeNode<T>>,
// 	parentKey: string,
// 	node: TreeNode<T>,
// 	index: number
// ): Array<TreeNode<T>> {
// 	return nodes.map((n) => {
// 		if (n.key === parentKey) {
// 			const kids = n.children ? [...n.children] : [];
// 			kids.splice(clamp(index, 0, kids.length), 0, node);
// 			return { ...(n as T), children: kids };
// 		}
// 		if (n.children?.length) {
// 			return {
// 				...(n as T),
// 				children: insertInto(n.children, parentKey, node, index),
// 			};
// 		}
// 		return n;
// 	});
// }

// const clamp = (v: number, min: number, max: number) =>
// 	Math.max(min, Math.min(max, v));
