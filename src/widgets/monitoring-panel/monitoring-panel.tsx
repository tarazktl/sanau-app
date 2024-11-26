"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { ReadoutLeftSection } from "@/features/readout/readout-left-section/readout-left-section.ui";
import { ReadoutRightSection } from "@/features/readout/readout-right-section/readout-right-section";
import { HeaderTitle, MeterTypeTabs, TReactFC } from "@/shared";
import { Grid, Title } from "@mantine/core";

export const MonitoringPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Мониторинг показаний" />
      </AdminLayoutHeaderPortal>
      <MeterTypeTabs path="monitoring" />
      <Grid columns={13}>
        <Grid.Col span={4}>
          <ReadoutLeftSection />
        </Grid.Col>
        <Grid.Col span={9}>
          <ReadoutRightSection />
        </Grid.Col>
      </Grid>
    </>
  );
};
