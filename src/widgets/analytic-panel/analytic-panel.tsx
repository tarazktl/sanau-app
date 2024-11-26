"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { Analytic } from "@/features/analytic/analytic";
import { HeaderTitle, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const AnalyticPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Аналитика" />
        </Group>
      </AdminLayoutHeaderPortal>
      <Analytic />
    </>
  );
};
