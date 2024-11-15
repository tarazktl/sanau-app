import { TReactFC } from "@/shared";
import {
  Box,
  Checkbox,
  Group,
  Loader,
  RenderTreeNodePayload,
  Text,
  Tooltip,
  useMantineTheme,
} from "@mantine/core";
import { IconCaretRightFilled, IconPointFilled } from "@tabler/icons-react";
import { useIntersection } from "@mantine/hooks";
import { forwardRef, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { IStructure, TMeterStatus } from "../types/structureType";
interface StructureTreeItemProps {
  node: any;
  expanded: boolean;
  isLoadingChildren: boolean;
  nodeProps: IStructure;
  onClick: (event: React.MouseEvent<HTMLDivElement>) => void;
  setMeterIdToParams: (value: string) => void;
  entry: IntersectionObserverEntry | null;
  tree: RenderTreeNodePayload["tree"];
  level: number;
}

export const StructureTreeItem: TReactFC<StructureTreeItemProps> = ({
  node,
  expanded,
  entry,
  nodeProps,
  tree,
  level,
  isLoadingChildren,
  onClick,
  setMeterIdToParams,
  ...rest
}) => {
  const checked = tree.isNodeChecked(node.value);
  const indeterminate = tree.isNodeIndeterminate(node.value);

  const searchParams = useSearchParams();
  const selectedMeterId = searchParams.get("selectedMeter");
  const meterStatus = searchParams.get("meterStatus") as TMeterStatus;

  const { hasChild, totalMeters } = nodeProps;

  return (
    <Group {...rest} wrap="nowrap" pl={level * 15}>
      <Checkbox.Indicator
        checked={checked}
        indeterminate={indeterminate}
        onClick={() =>
          !checked ? tree.checkNode(node.value) : tree.uncheckNode(node.value)
        }
      />
      <Group
        wrap="nowrap"
        w="100%"
        gap={5}
        justify="space-between"
        onClick={(event) => {
          onClick(event);
          if (!expanded && hasChild) {
            setMeterIdToParams(node.value); // Передаем id родителя для загрузки детей
          }
        }}
      >
        <Group gap={5} justify="space-between" align="center">
          {hasChild ? (
            <IconCaretRightFilled
              size={16}
              style={{
                transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
                transition: "transform 0.2s",
              }}
            />
          ) : (
            <IconPointFilled size={16} />
          )}
          <Tooltip label={node.label} position="top" withArrow>
            <Text maw={200} truncate>
              {node.label}
            </Text>
          </Tooltip>
        </Group>

        {hasChild && (
          <Group
            justify="center"
            miw={58}
            maw={58}
            p="xs"
            py={4}
            style={{
              backgroundColor: "var(--mantine-color-pastelBlack-0)",
              borderRadius: "var(--mantine-radius-sm)",
            }}
          >
            {isLoadingChildren && node.value === selectedMeterId ? (
              <Loader size={15} />
            ) : (
              <Group wrap="nowrap" gap={3} justify="center" align="center">
                <Text size="xs">{totalMeters}</Text>
              </Group>
            )}
          </Group>
        )}
      </Group>
    </Group>
  );
};
