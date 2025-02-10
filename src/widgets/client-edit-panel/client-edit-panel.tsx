"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import {
  getClientById,
  updateClientFl,
  updateClientYl,
} from "@/entities/client/api/client-api";
import {
  ClientType,
  ICreateClientFl,
  ICreateClientYl,
} from "@/entities/client/types/client-types";
import { ClientForm } from "@/features/client/client-form";
import {
  HeaderTitle,
  ICON_SIZE,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { convertToBackNumberType } from "@/shared/utils/convertPhoneNumber";
import { Button, Grid, Group, Paper, Skeleton, TextInput } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";

export const ClientEditPanel: TReactFC = () => {
  const { clientId } = useParams();
  const searchParams = useSearchParams();
  const rawRoleName = searchParams.get("role");
  const router = useRouter();

  const { data: clientData, isLoading } = useQuery({
    queryKey: ["get-client-id", clientId],
    queryFn: () => getClientById(clientId as string),
  });

  console.log(clientData);

  const roleName =
    rawRoleName === "ФЛ" ? "fl" : rawRoleName === "ЮЛ(админ)" ? "yl" : null;

  const queryClient = useQueryClient();

  const { mutate: updateClient_Yl } = useMutation({
    mutationKey: ["edit-client"],
    mutationFn: updateClientYl,
    onSuccess: (data) => {
      showSuccessNotification({
        updateId: "edit-client",
        notificationProps: {
          title: "Клиент успешно обновлен",
          message: data.message ?? "Клиент успешно обновлен",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["get-client-id", clientId] });
      router.push("/clients");
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "edit-client",
        notificationProps: {
          title: "Ошибка при обновлении клиента",
          message: error.message ?? "Не удалось обновить клиента",
        },
      });
    },
  });

  const { mutate: updateClient_Fl } = useMutation({
    mutationKey: ["edit-client"],
    mutationFn: updateClientFl,
    onSuccess: (data) => {
      showSuccessNotification({
        updateId: "edit-client",
        notificationProps: {
          title: "Клиент успешно обновлен",
          message: data.message ?? "Клиент успешно обновлен",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["get-client-id", clientId] });
      router.push("/clients");
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "edit-client",
        notificationProps: {
          title: "Ошибка при обновлении клиента",
          message: error.message ?? "Не удалось обновить клиента",
        },
      });
    },
  });

  const handleEditClient = async (values: any) => {
    showLoadingNotification({
      notificationProps: {
        id: "edit-client",
        title: "Редактирование клиента",
        message: "Пожалуйста, подождите...",
      },
    });

    if (roleName === "yl") {
      await updateClient_Yl({
        ...values,
        id: clientId,
        phoneNumber: convertToBackNumberType(values.phoneNumber),
      });
    } else {
      await updateClient_Fl({
        ...values,
        id: clientId,
        phoneNumber: convertToBackNumberType(values.phoneNumber),
      });
    }
  };

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle
            title={
              roleName === "yl"
                ? "Редактировать клиента Юр.лицо"
                : "Редактировать клиента Физ.лицо"
            }
          />
          <Button
            type="submit"
            form="client-form"
            leftSection={<IconPlus size={ICON_SIZE} />}
          >
            Сохранить
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>

      {isLoading ? (
        <Skeleton height={500} />
      ) : (
        <ClientForm
          clientType={roleName as "yl" | "fl"}
          onSubmit={handleEditClient}
          client={clientData}
        />
      )}
    </>
  );
};
