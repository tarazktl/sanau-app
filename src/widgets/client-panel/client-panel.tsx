"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { EClientType } from "@/entities/client/types/client-types";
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
          <div style={{ display: "flex", gap: "10px" }}>
            <Button
              component={Link}
              passHref
              href="/clients/create?type=yl"
              leftSection={<IconPlus size={ICON_SIZE} />}
              size="sm"
            >
              Создать юр.лицо
            </Button>
            <Button
              component={Link}
              passHref
              href="/clients/create?type=fl"
              leftSection={<IconPlus size={ICON_SIZE} />}
              size="sm"
            >
              Создать физ.лицо
            </Button>
          </div>
        </Group>
      </AdminLayoutHeaderPortal>
      <Client />
    </>
  );
};
