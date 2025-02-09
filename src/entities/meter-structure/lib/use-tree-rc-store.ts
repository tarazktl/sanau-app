import { create } from "zustand";
import { IStructure } from "../types/structureType";
import { Key } from "rc-tree/lib/interface";

interface TreeState {
  expandedKeys: Key[];
  setExpandedKeys: (keys: Key[]) => void;
  treeData: IStructure[];
  setTreeData: (data: IStructure[]) => void;
  addChildren: (parentKey: string, children: IStructure[]) => void;
  checkedKeys: Key[];
  setCheckedKeys: (keys: Key[]) => void;
}

const updateTreeData = (
  treeData: IStructure[],
  key: string,
  children: IStructure[]
): IStructure[] => {
  return treeData.map((node) => {
    if (children[0]?.parentKey !== key) {
      return node;
    }

    if (node.key === key) {
      // Если нашли нужный узел, обновляем его children
      return {
        ...node,
        children: children.map((child) => ({
          ...child,
          parentKey: key,
        })),
      };
    }
    if (node.children) {
      // Если есть дочерние элементы, рекурсивно ищем в них
      return {
        ...node,
        children: updateTreeData(node.children, key, children),
      };
    }
    return node;
  });
};

export const useTreeStore = create<TreeState>((set) => ({
  expandedKeys: [],
  setExpandedKeys: (keys) => set({ expandedKeys: keys }),
  treeData: [],
  setTreeData: (data) => set({ treeData: data }),
  addChildren: (parentKey: string, children: IStructure[]) =>
    set((state) => ({
      treeData: updateTreeData(state.treeData, parentKey, children),
    })),
  checkedKeys: [],
  setCheckedKeys: (keys) => set({ checkedKeys: keys }),
}));
