import type { QueryClient } from '@tanstack/react-query';

import type { FolderStructure } from '../types/meter-management-type';

type Snapshot = Array<[readonly unknown[], FolderStructure[] | undefined]>;

const rootKey = (deviceType: string) =>
	['rootStructureMeters', deviceType] as const;

const childrenKeyPrefix = (deviceType: string) =>
	['folder-children', deviceType] as const;

const childrenKey = (deviceType: string, parentId: string) =>
	['folder-children', deviceType, parentId] as const;

export function invalidateTree(qc: QueryClient, deviceType: string) {
	qc.invalidateQueries({ queryKey: rootKey(deviceType) });
	qc.invalidateQueries({ queryKey: childrenKeyPrefix(deviceType) });
}

/** Снимок всех актуальных кэшей дерева (root + все children) для отката оптимистики. */
export function snapshotTree(qc: QueryClient, deviceType: string): Snapshot {
	const snap: Snapshot = [];
	const root = qc.getQueryData<FolderStructure[]>(rootKey(deviceType));
	snap.push([rootKey(deviceType), root]);
	const children = qc.getQueriesData<FolderStructure[]>({
		queryKey: childrenKeyPrefix(deviceType),
	});
	for (const [key, data] of children) {
		snap.push([key, data]);
	}
	return snap;
}

/** Восстановить снимок (rollback). */
export function restoreTree(qc: QueryClient, snapshot: Snapshot) {
	for (const [key, data] of snapshot) {
		qc.setQueryData(key, data);
	}
}

/** Удаление узла по id из всех кэшей дерева (root + все children). */
export function removeNodeFromTreeCache(
	qc: QueryClient,
	deviceType: string,
	id: string
) {
	qc.setQueryData<FolderStructure[] | undefined>(
		rootKey(deviceType),
		(old) => (old ? old.filter((n) => n.id !== id) : old)
	);
	qc.setQueriesData<FolderStructure[] | undefined>(
		{ queryKey: childrenKeyPrefix(deviceType) },
		(old) => (old ? old.filter((n) => n.id !== id) : old)
	);
}

/** Обновить detail у узла по id во всех кэшах. */
export function updateNodeInTreeCache(
	qc: QueryClient,
	deviceType: string,
	id: string,
	patch: Partial<Pick<FolderStructure, 'detail'>>
) {
	const apply = (nodes: FolderStructure[] | undefined) =>
		nodes?.map((n) =>
			n.id === id ? { ...n, detail: { ...n.detail, ...patch.detail } } : n
		);
	qc.setQueryData<FolderStructure[] | undefined>(rootKey(deviceType), apply);
	qc.setQueriesData<FolderStructure[] | undefined>(
		{ queryKey: childrenKeyPrefix(deviceType) },
		apply
	);
}

/** Добавить узел в дочерние конкретного родителя. parentId=null → добавляем в root. */
export function addNodeToTreeCache(
	qc: QueryClient,
	deviceType: string,
	parentId: string | null,
	node: FolderStructure
) {
	if (parentId === null) {
		qc.setQueryData<FolderStructure[] | undefined>(rootKey(deviceType), (old) =>
			old ? [...old, node] : [node]
		);
		return;
	}
	qc.setQueryData<FolderStructure[] | undefined>(
		childrenKey(deviceType, parentId),
		(old) => (old ? [...old, node] : [node])
	);
	// Пометить родителя как имеющего детей в кэше root и других children-кэшах
	const markHasChild = (nodes: FolderStructure[] | undefined) =>
		nodes?.map((n) =>
			n.id === parentId && !n.hasChild ? { ...n, hasChild: true } : n
		);
	qc.setQueryData<FolderStructure[] | undefined>(
		rootKey(deviceType),
		markHasChild
	);
	qc.setQueriesData<FolderStructure[] | undefined>(
		{ queryKey: childrenKeyPrefix(deviceType) },
		markHasChild
	);
}

export const treeCacheKeys = {
	root: rootKey,
	children: childrenKey,
	childrenPrefix: childrenKeyPrefix,
};
