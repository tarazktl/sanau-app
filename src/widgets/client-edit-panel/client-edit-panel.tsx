"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import {
  getClientById,
  updateClientFl,
  updateClientYl,
} from "@/entities/client/api/client-api";
import {
  EClientType,
  ICreateClientFl,
  ICreateClientYl,
} from "@/entities/client/types/client-types";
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

  const roleName =
    rawRoleName === "ФЛ"
      ? EClientType.FL
      : rawRoleName === "ЮЛ(админ)"
      ? EClientType.YL
      : null;

  const queryClient = useQueryClient();

  const { mutate: updateClient_Yl } = useMutation({
    mutationKey: ["edit-client-YL"],
    mutationFn: updateClientYl,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "edit-client-YL",
        notificationProps: {
          title: "Клиент успешно обновлен",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      router.push("/clients");
    },
    onError: () => {
      showErrorNotification({
        updateId: "edit-client-YL",
        notificationProps: {
          title: "Ошибка при обновлении клиента",
        },
      });
    },
  });

  const { mutate: updateClient_Fl } = useMutation({
    mutationKey: ["edit-client-FL"],
    mutationFn: updateClientFl,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "edit-client-FL",
        notificationProps: {
          title: "Клиент успешно обновлен",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      router.push("/clients");
    },
    onError: () => {
      showErrorNotification({
        updateId: "edit-client-FL",
        notificationProps: {
          title: "Ошибка при обновлении клиента",
        },
      });
    },
  });

  const handleEditClient = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    if (roleName === "yl") {
      const clientData: ICreateClientYl = {
        id: clientId as string,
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
          id: "edit-client-YL",
          title: "Обновление клиента Юр.лицо...",
        },
      });

      updateClient_Yl(clientData);
    } else if (roleName === "fl") {
      const clientData: ICreateClientFl = {
        id: clientId as string,
        lastname: formData.get("lastname") as string,
        firstname: formData.get("firstname") as string,
        personalAccountNumber: formData.get("personalAccountNumber") as string,
        phoneNumber: formData.get("phoneNumber") as string,
        email: formData.get("email") as string,
      };

      showLoadingNotification({
        notificationProps: {
          id: "edit-client-FL",
          title: "Обновление клиента Физ.лицо...",
        },
      });

      updateClient_Fl(clientData);
    } else {
      showErrorNotification({
        notificationProps: {
          title: "Ошибка",
          message: "Неизвестный тип клиента",
        },
      });
    }
  };

  if (!clientData) {
    return <div>Клиент не найден</div>;
  }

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
            form="client-edit-form"
            leftSection={<IconPlus size={ICON_SIZE} />}
          >
            Изменить
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>
      <Paper
        p="md"
        component="form"
        id="client-edit-form"
        style={{ height: "calc(100vh - 105px)" }}
        onSubmit={handleEditClient}
      >
        <Grid columns={12}>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="lastname"
              required
              label="Фамилия"
              placeholder="Введите фамилию"
              defaultValue={clientData.lastname}
            />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="firstname"
              required
              label="Имя"
              placeholder="Введите имя"
              defaultValue={clientData.firstname}
            />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="fathersname"
              label="Отчество"
              placeholder="Введите отчество"
              defaultValue={clientData.fathersname}
            />
          </Grid.Col>

          {roleName === "yl" && (
            <>
              <Grid.Col span={{ md: 6, sm: 12 }}>
                <TextInput
                  name="organization"
                  required
                  label="Наименование организации"
                  placeholder="Введите наименование организации"
                  defaultValue={clientData.organization}
                />
              </Grid.Col>
              <Grid.Col span={{ md: 6, sm: 12 }}>
                <TextInput
                  name="position"
                  label="Должность"
                  placeholder="Введите должность"
                  defaultValue={clientData.position}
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
              defaultValue={clientData.personalAccountNumber}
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
              defaultValue={clientData.phoneNumber}
            />
          </Grid.Col>
          <Grid.Col span={{ md: 4, sm: 12 }}>
            <TextInput
              name="email"
              label="Электронная почта"
              placeholder="Введите электронную почту"
              defaultValue={clientData.email}
            />
          </Grid.Col>
        </Grid>
      </Paper>
    </>
  );
};
