import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { HeaderTitle, ICON_SIZE, MeterTypeTabs, TReactFC, useMeterTypeAccessGuard } from "@/shared";
import { Group, Button } from "@mantine/core";
import { IconSettingsAutomation } from "@tabler/icons-react";
import { Report } from "@/features/report/report.ui";
import { DynamicReportTableContainer } from "@/features/dynamic-report/dynamic-report.ui";
export const DynamicReportPanel: TReactFC = () => {
  useMeterTypeAccessGuard({ path: "report/dynamic" });
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Динамичные отчеты" />
        </Group>
      </AdminLayoutHeaderPortal>
      <MeterTypeTabs path="report/dynamic" />
      <DynamicReportTableContainer />
    </>
  );
};
