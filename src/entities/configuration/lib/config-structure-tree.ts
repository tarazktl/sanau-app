import { create } from "zustand";
import { Key } from "rc-tree/lib/interface";
import { IStructure } from "@/shared";
import { IConfigType } from "../types/configuration-type";

interface TreeState {
  expandedKeys: Key[];
  setExpandedKeys: (keys: Key[]) => void;
  treeData: IConfigType[];
  setTreeData: (data: IConfigType[]) => void;
  addChildren: (parentKey: string, children: IConfigType[]) => void;
  removeNode: (key: string) => void;
  updateNodeInTree: (key: string, title: string) => void;
  addNode: (newNode: {
    key: string;
    title: string;
    parentKey: string | null;
  }) => void;
}

const removeNodeFromTree = (
  treeData: IConfigType[],
  key: string
): IConfigType[] => {
  return treeData
    .filter((node) => node.key !== key) // Удаляем узел, если его id совпадает
    .map((node) => ({
      ...node,
      children: node.children
        ? removeNodeFromTree(node.children, key)
        : node.children,
    }));
};

const updateNodeInTree = (
  treeData: IConfigType[],
  key: string,
  title: string
): IConfigType[] => {
  return treeData.map((node) => {
    if (node.key === key) {
      // Обновляем только имя узла
      return {
        ...node,
        title: title,
      };
    }

    // Рекурсивно обрабатываем дочерние узлы
    if (node.children) {
      return {
        ...node,
        children: updateNodeInTree(node.children, key, title),
      };
    }

    return node; // Возвращаем узел без изменений
  });
};

const addNodeToTree = (
  treeData: IConfigType[],
  newNode: {
    key: string;
    title: string;
    parentKey: string | null;
  }
): IConfigType[] => {
  if (newNode.parentKey === null) {
    return [
      ...treeData,
      {
        haveParent: false,
        icon: "map",
        inactiveMeters: 0,
        key: newNode.key,
        title: newNode.title,
        meterName: null,
        type: "Structure",
        unitedMeter: null,
        activeMeters: 0,
        children: [],
        isGroup: true,
      },
    ];
  }
  return treeData.map((node) => {
    if (node.key === newNode.parentKey) {
      // Если нашли родителя, добавляем новый узел
      return {
        ...node,
        hasChild: true, // Родитель теперь имеет детей
        children: [
          ...(node.children || []),
          {
            haveParent: true,
            icon: "map",
            inactiveMeters: 0,
            key: newNode.key,
            title: newNode.title,
            meterName: null,
            type: "Structure",
            unitedMeter: null,
            activeMeters: 0,
            children: [],
            isGroup: true,
          },
        ],
      };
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
  treeData: IConfigType[],
  key: string,
  children: IConfigType[]
): IConfigType[] => {
  return treeData.map((node) => {
    if (node.key === key) {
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

export const useConfigTreeStore = create<TreeState>((set) => ({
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
  updateNodeInTree: (key, label) =>
    set((state) => ({
      treeData: updateNodeInTree(state.treeData, key, label),
    })),
  addNode: (newNode) =>
    set((state) => ({
      treeData: addNodeToTree(state.treeData, newNode),
    })),
}));
