import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { HeaderTitle, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const ReleLogsHistoryPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Реле нагрузки" />
        </Group>
      </AdminLayoutHeaderPortal>
    </>
  );
};
