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
import { Button, Grid, Group, Paper, TextInput } from "@mantine/core";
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

export const ClientCreatePanel: TReactFC = () => {
  const searchParams = useSearchParams();
  const clientType = searchParams.get("type");
  const router = useRouter();

  const queryClient = useQueryClient();
  const { mutate: createClient_Yl } = useMutation({
    mutationKey: ["create-client-YL"],
    mutationFn: createClientYl,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "create-client-YL",
        notificationProps: {
          title: "Клиент успешно Создан",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      router.push("/clients");
    },
    onError: () => {
      showErrorNotification({
        updateId: "create-client-YL",
        notificationProps: {
          title: "Ошибка при удалении клиента",
        },
      });
    },
  });

  const { mutate: createClient_Fl } = useMutation({
    mutationKey: ["create-client-FL"],
    mutationFn: createClientFl,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "create-client-FL",
        notificationProps: {
          title: "Клиент успешно создан",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      router.push("/clients");
    },
    onError: () => {
      showErrorNotification({
        updateId: "create-client-FL",
        notificationProps: {
          title: "Ошибка при создании клиента",
        },
      });
    },
  });

  const handleCreateClient = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    if (clientType === "yl") {
      const clientData: ICreateClientYl = {
        email: formData.get("email") as string,
        fathersname: formData.get("fathersname") as string,
        firstname: formData.get("firstname") as string,
        lastname: formData.get("lastname") as string,
        organization: formData.get("organization") as string,
        personalAccountNumber: formData.get("personalAccountNumber") as string,
        phoneNumber: formData.get("phoneNumber") as string,
        position: formData.get("position") as string,
      };

      showLoadingNotification({
        notificationProps: {
          id: "create-client-YL",
          title: "Создание клиента Юр.лицо...",
        },
      });

      createClient_Yl(clientData);
    } else if (clientType === "fl") {
      const clientData: ICreateClientFl = {
        lastname: formData.get("lastname") as string,
        firstname: formData.get("firstname") as string,
        personalAccountNumber: formData.get("personalAccountNumber") as string,
        phoneNumber: formData.get("phoneNumber") as string,
        email: formData.get("email") as string,
      };

      showLoadingNotification({
        notificationProps: {
          id: "create-client-FL",
          title: "Создание клиента Физ.лицо...",
        },
      });

      createClient_Fl(clientData);
    } else {
      showErrorNotification({
        notificationProps: {
          title: "Ошибка",
          message: "Неизвестный тип клиента",
        },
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
            form="client-create-form"
            leftSection={<IconPlus size={ICON_SIZE} />}
          >
            Создать
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>

      <Paper
        p="md"
        component="form"
        id="client-create-form"
        style={{ height: "calc(100vh - 105px)" }}
        onSubmit={handleCreateClient}
      >
        <Grid columns={12}>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="lastname"
              required
              label="Фамилия"
              placeholder="Введите фамилию"
            />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="firstname"
              required
              label="Имя"
              placeholder="Введите имя"
            />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="fathersname"
              label="Отчество"
              placeholder="Введите отчество"
            />
          </Grid.Col>

          {clientType === "yl" && (
            <>
              <Grid.Col span={{ md: 6, sm: 12 }}>
                <TextInput
                  name="organization"
                  required
                  label="Наименование организации"
                  placeholder="Введите наименование организации"
                />
              </Grid.Col>
              <Grid.Col span={{ md: 6, sm: 12 }}>
                <TextInput
                  name="position"
                  label="Должность"
                  placeholder="Введите должность"
                />
              </Grid.Col>
            </>
          )}
        </Grid>

        <Grid>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="personalAccountNumber"
              required
              label="Номер лицевого счета"
              placeholder="Введите номер лицевого счета"
            />
          </Grid.Col>
        </Grid>
        <Grid>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="phoneNumber"
              required
              label="Номер телефона"
              placeholder="Введите номер телефона"
            />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="email"
              label="Электронная почта"
              placeholder="Введите электронную почту"
            />
          </Grid.Col>
        </Grid>
      </Paper>
    </>
  );
};
