import { create } from "zustand";
import { Key } from "rc-tree/lib/interface";
import { IStructure } from "@/shared";
import { FolderStructure } from "../types/meter-management-type";

interface TreeState {
  expandedKeys: Key[];
  setExpandedKeys: (keys: Key[]) => void;
  treeData: FolderStructure[];
  setTreeData: (data: FolderStructure[]) => void;
  addChildren: (parentKey: string, children: FolderStructure[]) => void;
  removeNode: (key: string) => void;
  updateNodeInTree: (updateNode: {
    id: string;
    title: string;
    type: "folder" | "concentrator";
    port?: string;
  }) => void;
  addNode: (newNode: {
    id: string;
    title: string;
    parentId: string | null;
    type: "folder" | "concentrator";
    port?: string;
  }) => void;
  moveNode: (nodeId: string, newParentId: string | null) => void;
  openedConcentratorInfoDrawer: boolean;
  openConcentratorInfoDrawer: () => void;
  closeConcentratorInfoDrawer: () => void;
  openedConcentratorInfoDrawerId: string | null;

  setOpenedConcentratorInfoDrawerId: (id: string | null) => void;
}

const removeNodeFromTree = (
  treeData: FolderStructure[],
  key: string
): FolderStructure[] => {
  return treeData
    .filter((node) => node.id !== key) // Удаляем узел, если его id совпадает
    .map((node) => ({
      ...node,
      children: node.children
        ? removeNodeFromTree(node.children, key)
        : node.children,
    }));
};

const updateNodeInTree = (
  treeData: FolderStructure[],
  updateNode: {
    id: string;
    title: string;
    type: "folder" | "concentrator";
    port?: string;
  }
): FolderStructure[] => {
  return treeData.map((node) => {
    if (node.id === updateNode.id) {
      if (updateNode.type === "folder") {
        // Обновляем только имя узла
        return {
          ...node,
          detail: {
            ...node.detail,
            title: updateNode.title,
          },
        };
      }

      if (updateNode.type === "concentrator") {
        return {
          ...node,
          detail: {
            ip: updateNode.title,
            port: updateNode.port,
          },
        };
      }
    }

    // Рекурсивно обрабатываем дочерние узлы
    if (node.children) {
      return {
        ...node,
        children: updateNodeInTree(node.children, updateNode),
      };
    }

    return node; // Возвращаем узел без изменений
  });
};

const addNodeToTree = (
  treeData: FolderStructure[],
  newNode: {
    id: string;
    title: string;
    parentId: string | null;
    type: "folder" | "concentrator";
    port?: string;
  }
): FolderStructure[] => {
  if (newNode.parentId === null && newNode.type === "folder") {
    return [
      ...treeData,
      {
        id: newNode.id,
        parentId: null,
        type: "folder",
        hasChild: false,
        deviceTypeCode: "folder",
        detail: {
          title: newNode.title,
        },
        children: [],
      },
    ];
  }

  if (newNode.parentId === null && newNode.type === "concentrator") {
    return [
      ...treeData,
      {
        id: newNode.id,
        parentId: null,
        type: "concentrator",
        hasChild: false,
        deviceTypeCode: "concentrator",
        detail: {
          ip: newNode.title,
          port: newNode.port,
        },
        children: [],
      },
    ];
  }

  return treeData.map((node) => {
    if (node.id === newNode.parentId) {
      // Если нашли родителя, добавляем новый узел
      if (newNode.type === "folder") {
        return {
          ...node,
          hasChild: true, // Родитель теперь имеет детей
          children: [
            ...(node.children || []),
            {
              id: newNode.id,
              parentId: newNode.parentId,
              type: "folder",
              hasChild: false,
              deviceTypeCode: "folder",
              detail: {
                title: newNode.title,
              },
              children: [],
            },
          ],
        };
      }

      if (newNode.type === "concentrator") {
        return {
          ...node,
          hasChild: true,
          children: [
            ...(node.children || []),
            {
              id: newNode.id,
              parentId: newNode.parentId,
              type: "concentrator",
              hasChild: false,
              deviceTypeCode: "concentrator",
              detail: {
                ip: newNode.title,
                port: newNode.port,
              },
              children: [],
            },
          ],
        };
      }
    }

    // Рекурсивно обрабатываем дочерние узлы
    if (node.children) {
      return {
        ...node,
        children: addNodeToTree(node.children, newNode),
      };
    }

    return node; // Возвращаем узел без изменений
  });
};

const updateTreeData = (
  treeData: FolderStructure[],
  key: string,
  children: FolderStructure[]
): FolderStructure[] => {
  return treeData.map((node) => {
    if (node.id === key) {
      return {
        ...node,
        children: children.map((child) => ({
          ...child,
          parentKey: key,
        })),
      };
    }
    if (node.children) {
      return {
        ...node,
        children: updateTreeData(node.children, key, children),
      };
    }
    return node;
  });
};

// Находит и извлекает узел из дерева
const findAndExtractNode = (
  treeData: FolderStructure[],
  nodeId: string
): { node: FolderStructure | null; tree: FolderStructure[] } => {
  let foundNode: FolderStructure | null = null;

  const extract = (nodes: FolderStructure[]): FolderStructure[] => {
    return nodes.reduce<FolderStructure[]>((acc, node) => {
      if (node.id === nodeId) {
        foundNode = node;
        return acc;
      }
      if (node.children && node.children.length > 0) {
        const newChildren = extract(node.children);
        acc.push({
          ...node,
          children: newChildren,
          hasChild: newChildren.length > 0,
        });
      } else {
        acc.push(node);
      }
      return acc;
    }, []);
  };

  const newTree = extract(treeData);
  return { node: foundNode, tree: newTree };
};

// Вставляет узел в новое место
const insertNodeInTree = (
  treeData: FolderStructure[],
  node: FolderStructure,
  newParentId: string | null
): FolderStructure[] => {
  const updatedNode = { ...node, parentId: newParentId };

  // Если newParentId === null, добавляем в корень
  if (newParentId === null) {
    return [...treeData, updatedNode];
  }

  // Иначе ищем родителя и добавляем в его children
  return treeData.map((n) => {
    if (n.id === newParentId) {
      return {
        ...n,
        hasChild: true,
        children: [...(n.children || []), updatedNode],
      };
    }
    if (n.children && n.children.length > 0) {
      return {
        ...n,
        children: insertNodeInTree(n.children, node, newParentId),
      };
    }
    return n;
  });
};

// Перемещает узел в новое место
const moveNodeInTree = (
  treeData: FolderStructure[],
  nodeId: string,
  newParentId: string | null
): FolderStructure[] => {
  const { node, tree } = findAndExtractNode(treeData, nodeId);
  if (!node) return treeData;
  return insertNodeInTree(tree, node, newParentId);
};

export const useFolderStructureTreeStore = create<TreeState>((set) => ({
  expandedKeys: [],
  setExpandedKeys: (keys) => set({ expandedKeys: keys }),
  treeData: [],
  setTreeData: (data) => set({ treeData: data }),
  addChildren: (parentKey, children) =>
    set((state) => ({
      treeData: updateTreeData(state.treeData, parentKey, children),
    })),
  removeNode: (key: string) =>
    set((state) => ({
      treeData: removeNodeFromTree(state.treeData, key),
    })),
  updateNodeInTree: (updateNode) =>
    set((state) => ({
      treeData: updateNodeInTree(state.treeData, updateNode),
    })),
  addNode: (newNode) =>
    set((state) => ({
      treeData: addNodeToTree(state.treeData, newNode),
    })),
  moveNode: (nodeId, newParentId) =>
    set((state) => ({
      treeData: moveNodeInTree(state.treeData, nodeId, newParentId),
    })),
  openedConcentratorInfoDrawer: false,
  openConcentratorInfoDrawer: () =>
    set({ openedConcentratorInfoDrawer: true }),
  closeConcentratorInfoDrawer: () =>
    set({ openedConcentratorInfoDrawer: false }),
  openedConcentratorInfoDrawerId: null,
  setOpenedConcentratorInfoDrawerId: (id) =>
    set({ openedConcentratorInfoDrawerId: id }),
}));
