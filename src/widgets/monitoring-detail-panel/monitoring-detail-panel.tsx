"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MonitoringList } from "@/features/monitoring/monitoring-list";
import { HeaderTitle, TReactFC } from "@/shared";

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
