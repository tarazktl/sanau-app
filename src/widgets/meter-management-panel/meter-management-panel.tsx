"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MeterManagementLeftSection } from "@/features/meter-management/meter-management-left-section/meter-management-left-section";
import { MeterManagementRightSection } from "@/features/meter-management/meter-management-right-section/meter-management-right-section";
import { HeaderTitle } from "@/shared";
import { Box, Grid, Paper, Title } from "@mantine/core";

export const MeterManagementPanel: React.FC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Конфигурация системы" />
      </AdminLayoutHeaderPortal>
      <Grid columns={13}>
        <Grid.Col span={4}>
          <Paper p="xs" h="100vh - 200px">
            <MeterManagementLeftSection />
          </Paper>
        </Grid.Col>
        <Grid.Col span={9}>
          <Paper p="xs" h="100vh - 200px">
            <MeterManagementRightSection />
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  );
};
