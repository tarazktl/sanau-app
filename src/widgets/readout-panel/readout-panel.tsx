"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { ReadoutLeftSection } from "@/features/readout/readout-left-section/readout-left-section.ui";
import { ReadoutRightSection } from "@/features/readout/readout-right-section/readout-right-section";
import { HeaderTitle, ICON_SIZE, MeterTypeTabs, TReactFC } from "@/shared";
import { Button, Grid, Group, Title } from "@mantine/core";
import {
  IconArrowMoveRightFilled,
  IconSettingsAutomation,
  IconZoomScan,
} from "@tabler/icons-react";

export const ReadoutPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Считывание показаний" />
          <Group>
            <Button leftSection={<IconArrowMoveRightFilled size={ICON_SIZE} />}>
              Показать
            </Button>
            <Button leftSection={<IconSettingsAutomation size={ICON_SIZE} />}>
              Считать показания
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>
      <MeterTypeTabs />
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

// featura - > enti x


// enti -> featura -> widget -> page(app)