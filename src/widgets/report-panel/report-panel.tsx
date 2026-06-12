import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { HeaderTitle, ICON_SIZE, MeterTypeTabs, TReactFC, useMeterTypeAccessGuard } from "@/shared";
import { Group, Button } from "@mantine/core";
import { IconSettingsAutomation } from "@tabler/icons-react";
import { Report } from "@/features/report/report.ui";
export const ReportPanel: TReactFC = () => {
  useMeterTypeAccessGuard({ path: "report/static" });
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Отчеты" />
        </Group>
      </AdminLayoutHeaderPortal>
      <MeterTypeTabs path="report/static" />
      <Report />
    </>
  );
};
