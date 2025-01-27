"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { MonitoringList } from "@/features/monitoring/monitoring-list";
import { ReadoutLeftSection } from "@/features/readout/readout-left-section/readout-left-section.ui";
import { ReadoutRightSection } from "@/features/readout/readout-right-section/readout-right-section";
import { HeaderTitle, MeterTypeTabs, TReactFC } from "@/shared";
import { Grid, Title } from "@mantine/core";

export const MonitoringDetailPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Мониторинг показаний" />
      </AdminLayoutHeaderPortal>
      <MonitoringList />
    </>
  );
};
