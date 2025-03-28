import { useTreeStore } from "@/entities/meter-structure/lib/use-tree-rc-store";
import { RCStructureTree } from "@/entities/meter-structure/structure-tree";
import { getAccessibleGroups } from "@/entities/operator/api/operator-api";
import { TReactFC } from "@/shared";
import { ScrollAreaAutosize } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

export const OperatorGroupPermissionTree: TReactFC<{ login: string }> = ({
  login,
}) => {
  const { setCheckedKeys, checkedKeys } = useTreeStore();
  const { data: groups } = useQuery({
    queryKey: ["groups"],
    queryFn: () => getAccessibleGroups(login),
    enabled: !!login && login.length > 0,
  });

  useEffect(() => {
    if (groups) {
      setCheckedKeys(groups);
    }
  }, [groups]);

  return (
    <>
      <ScrollAreaAutosize offsetScrollbars h={"calc(100% - 50px)"}>
        <RCStructureTree isEditable={false} checkable={true} />
      </ScrollAreaAutosize>
    </>
  );
};
