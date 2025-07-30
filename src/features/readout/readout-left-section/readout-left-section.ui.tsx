import { RCStructureTree } from "@/entities/meter-structure/structure-tree";
import { StructureTreeSearchBar } from "@/entities/meter-structure/ui/structure-tree-search-bar.ui";
import { StructureTreeStatusFilterBar } from "@/entities/meter-structure/ui/structure-tree-status-filter-bar.ui";
import { TReactFC } from "@/shared";
import { Paper, ScrollAreaAutosize } from "@mantine/core";
import { useViewportSize } from "@mantine/hooks";


interface IReadoutLeftSectionProps {
  isEditable?: boolean;
}

export const ReadoutLeftSection: TReactFC<IReadoutLeftSectionProps> = ({
  isEditable = false,
}) => {
  const { height, width } = useViewportSize();

  return (
    <Paper p="xs" >
      <StructureTreeStatusFilterBar />

      <StructureTreeSearchBar />

      <ScrollAreaAutosize
        h={"calc(100vh - 290px)"}
        scrollbarSize={10}
        scrollHideDelay={0}
      >
        <RCStructureTree 
          withMeters={false}
          isEditable={isEditable} 
          height={height - 270}
        />
      </ScrollAreaAutosize>
    </Paper>
  );
};
