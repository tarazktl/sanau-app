// "use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { HeaderTitle, ICON_SIZE, TReactFC } from "@/shared";
import { Button, Grid, Group, Paper, TextInput } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { ClientCreateForm } from "./client-create-form";

export const ClientCreatePanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Создание  клиента Физ.лицо" />
          <Button
            type="submit"
            form="clients-form"
            leftSection={<IconPlus size={ICON_SIZE} />}
          >
            Создать
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>
      <ClientCreateForm />
    </>
  );
};
