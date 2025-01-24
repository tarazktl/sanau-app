import { RCStructureTree } from "@/entities/meter-structure/ui/rc-tree";
import { StructureTreeSearchBar } from "@/entities/meter-structure/ui/structure-tree-search-bar.ui";
import { StructureTreeStatusFilterBar } from "@/entities/meter-structure/ui/structure-tree-status-filter-bar.ui";
import { TReactFC } from "@/shared";
import { Box, Paper, ScrollAreaAutosize } from "@mantine/core";


interface IReadoutLeftSectionProps {
  isEditable?: boolean;
}

export const ReadoutLeftSection: TReactFC<IReadoutLeftSectionProps> = ({
  isEditable = false,
}) => {
  return (
    <Paper p="xs">
      <StructureTreeStatusFilterBar />

      <StructureTreeSearchBar />

      <ScrollAreaAutosize
        h={"calc(100vh - 270px)"}
        scrollbarSize={10}
        scrollHideDelay={0}
      >
        <RCStructureTree isEditable={isEditable} />
      </ScrollAreaAutosize>
    </Paper>
  );
};
