"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import {
  HeaderTitle,
  ICON_SIZE,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import {
  Button,
  Grid,
  Group,
  InputBase,
  Paper,
  TextInput,
} from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";

import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  createClientFl,
  createClientYl,
} from "@/entities/client/api/client-api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ICreateClientFl,
  ICreateClientYl,
} from "@/entities/client/types/client-types";
import { useForm } from "@mantine/form";
import { IMaskInput } from "react-imask";
import { ClientForm } from "@/features/client/client-form";
import { convertToBackNumberType } from "@/shared/utils/convertPhoneNumber";

export const ClientCreatePanel: TReactFC = () => {
  const searchParams = useSearchParams();
  const clientType = searchParams.get("type");
  const router = useRouter();

  const queryClient = useQueryClient();
  const { mutate: createClient_Yl } = useMutation({
    mutationKey: ["create-client"],
    mutationFn: createClientYl,
    onSuccess: (data) => {
      showSuccessNotification({
        updateId: "create-client",
        notificationProps: {
          title: "Клиент успешно создан",
          message: data.message ?? "Клиент успешно создан",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      router.push("/clients");
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "create-client",
        notificationProps: {
          title: "Ошибка при создании клиента",
          message: error.message ?? "Не удалось создать клиента",
        },
      });
    },
  });

  const { mutate: createClient_Fl } = useMutation({
    mutationKey: ["create-client"],
    mutationFn: createClientFl,
    onSuccess: (data) => {
      showSuccessNotification({
        updateId: "create-client",
        notificationProps: {
          title: "Клиент успешно создан",
          message: data.message ?? "Клиент успешно создан",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      router.push("/clients");
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "create-client",
        notificationProps: {
          title: "Ошибка при создании клиента",
          message: error.message ?? "Не удалось создать клиента",
        },
      });
    },
  });

  const handleSubmit = async (values: any) => {
    showLoadingNotification({
      notificationProps: {
        id: "create-client",
        title: "Создание клиента",
        message: "Пожалуйста, подождите...",
      },
    });

    if (clientType === "yl") {
      await createClient_Yl({
        ...values,
        phoneNumber: convertToBackNumberType(values.phoneNumber),
      });
    } else {
      await createClient_Fl({
        ...values,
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
              clientType === "yl"
                ? "Создание клиента Юр.лицо"
                : "Создание клиента Физ.лицо"
            }
          />
          <Button
            type="submit"
            form="client-form"
            leftSection={<IconPlus size={ICON_SIZE} />}
          >
            Создать
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>

      <ClientForm
        clientType={clientType as "yl" | "fl"}
        onSubmit={handleSubmit}
      />
    </>
  );
};
