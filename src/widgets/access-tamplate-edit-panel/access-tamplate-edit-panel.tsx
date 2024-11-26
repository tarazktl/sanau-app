"use client";
import { getAccessTemplateById } from "@/entities/access-template/api/access-template-api";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { AccessTemplate } from "@/features/access-template/access-template";
import { EditAccessTemplateForm } from "@/features/access-template/edit-access-template-form";
import { Relay } from "@/features/relay/relay.ui";
import { HeaderTitle, ICON_SIZE, MeterTypeTabs, TReactFC } from "@/shared";
import { Button, Group, Skeleton } from "@mantine/core";
import { IconEdit, IconPlus } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { match } from "ts-pattern";

export const AccessTemplateEditPanel: TReactFC = () => {
  const { accessTemplateId } = useParams();

  const isEditMode = accessTemplateId !== "create";

  const { data: accessTemplate, isLoading } = useQuery({
    queryKey: ["access-template", accessTemplateId],
    queryFn: () => getAccessTemplateById(accessTemplateId as string),
    enabled: isEditMode,
  });

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title={accessTemplate?.name ?? "Создание шаблона"} />
          <Button
            type="submit"
            form="access-template-form"
            leftSection={
              isEditMode ? (
                <IconEdit size={ICON_SIZE} />
              ) : (
                <IconPlus size={ICON_SIZE} />
              )
            }
          >
            {isEditMode ? "Сохранить" : "Создать"}
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>

      {match(isLoading)
        .with(true, () => <Skeleton height="calc(100vh - 100px)" />)
        .otherwise(() => (
          <EditAccessTemplateForm accessTemplate={accessTemplate ?? null} />
        ))}
    </>
  );
};
