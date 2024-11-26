"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { AccessTemplate } from "@/features/access-template/access-template";
import { Relay } from "@/features/relay/relay.ui";
import { HeaderTitle, ICON_SIZE, MeterTypeTabs, TReactFC } from "@/shared";
import { Button, Group } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import Link from "next/link";

export const AccessTemplatePanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Шаблоны прав доступа" />
          <Button
            component={Link}
            passHref
            href="/access-template/create"
            leftSection={<IconPlus size={ICON_SIZE} />}
          >
            Создать шаблон
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>
      <AccessTemplate />
    </>
  );
};
