"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { Client } from "@/features/client/client.ui";
import { HeaderTitle, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const ClientPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Клиенты" />
        </Group>
      </AdminLayoutHeaderPortal>
      <Client />
    </>
  );
};
