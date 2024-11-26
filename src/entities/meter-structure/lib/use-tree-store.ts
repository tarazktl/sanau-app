import { create } from "zustand";
import { TreeNodeData } from "@mantine/core";
import { IStructure } from "../types/structureType";

// Преобразование IStructure в TreeNodeData
const convertToTreeNode = (structure: IStructure): TreeNodeData => {
  return {
    label: structure.title,
    value: structure.key,
    nodeProps: {
      hasChild: structure.hasChild,
      activeMeters: structure.activeMeters,
      parentKey: structure.parentKey,
      inactiveMeters: structure.inactiveMeters,
      totalMeters: structure.totalMeters,
      filteredTotalMeterByStatus: structure.filteredTotalMeterByStatus,
      icon: structure.icon,
      type: structure.type,
    },
    children: [], // Дети могут быть добавлены позднее
  };
};

// Рекурсивная функция для обновления дерева
const recursiveUpdate = (
  treeData: TreeNodeData[],
  parentKey: string,
  children: IStructure[]
): TreeNodeData[] => {
  return treeData.map((node) => {
    if (children[0]?.parentKey !== parentKey) {
      return node;
    }

    if (node.value === parentKey) {
      // Если нашли родительский узел, обновляем его детей
      return {
        ...node,
        children: children.map(convertToTreeNode),
      };
    }

    if (node.children) {
      // Если есть дети, продолжаем рекурсивный поиск
      return {
        ...node,
        children: recursiveUpdate(node.children, parentKey, children),
      };
    }

    // Если есть дети, продолжаем рекурсивный поиск

    return node; // Возвращаем узел без изменений, если это не родитель
  });
};

// Zustand Store для хранения дерева
interface TreeState {
  treeData: TreeNodeData[];
  setTreeData: (data: IStructure[]) => void;
  addChildren: (parentKey: string, children: IStructure[]) => void;
  checkedNodeIds: string[];
  setCheckedNodeIds: (ids: string[]) => void;
}

export const useTreeStore = create<TreeState>((set) => ({
  treeData: [],
  checkedNodeIds: [],
  setCheckedNodeIds: (ids) => set({ checkedNodeIds: ids }),

  // Установка начальных данных
  setTreeData: (data: IStructure[]) =>
    set(() => ({
      treeData: data.map(convertToTreeNode),
    })),

  // Добавление детей к узлу с определенным parentKey
  addChildren: (parentKey, children) =>
    set((state) => ({
      treeData: recursiveUpdate(state.treeData, parentKey, children),
    })),
}));
