"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { Client } from "@/features/client/client.ui";
import { HeaderTitle, ICON_SIZE, TReactFC } from "@/shared";
import { Button, Group } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import Link from "next/link";

export const ClientPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Клиенты" />
          <Button
            component={Link}
            passHref
            href="/clients/create"
            leftSection={<IconPlus size={ICON_SIZE} />}
          >
            Создать шаблон
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>
      <Client />
    </>
  );
};
