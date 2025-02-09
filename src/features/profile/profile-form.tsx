"use client";

import {
  getCurrentUser,
  getProfileHistory,
  updateCurrentUser,
} from "@/entities/current-user/api/current-user-api";
import { useQuery, useMutation } from "@tanstack/react-query";
import { TReactFC } from "@/shared/types";
import { zodResolver } from "@mantine/form";
import { useForm } from "@mantine/form";
import { validationSchema } from "./lib/validation-schema";
import {
  Box,
  Grid,
  Group,
  InputBase,
  Paper,
  PasswordInput,
  Stack,
  TextInput,
  Title,
  Text,
} from "@mantine/core";
import {
  formatDateWithTime,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { IMaskInput } from "react-imask";
import { useRouter } from "next/navigation";
import {
  IconCircleCheck,
  IconClockHour10,
  IconCurrentLocation,
  IconExclamationCircle,
} from "@tabler/icons-react";
import { ICurrentUser } from "@/entities/current-user/types/current-user-types";

interface IProfileFormProps {
  profile: ICurrentUser;
}

export const ProfileForm: TReactFC<IProfileFormProps> = ({ profile }) => {
  const { push } = useRouter();

  const { data: profileHistory } = useQuery({
    queryKey: ["profile-history"],
    queryFn: getProfileHistory,
  });

  const { mutate: updateCurrentUserMutation, isPending } = useMutation({
    mutationFn: updateCurrentUser,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "update-current-user",
        notificationProps: {
          title: "Обновление профиля",
          message: "Профиль успешно обновлен",
        },
      });
      push("/main");
    },

    onError: (error) => {
      showErrorNotification({
        updateId: "update-current-user",
        notificationProps: {
          title: "Обновление профиля",
          message: error.message ?? "Ошибка при обновлении профиля",
        },
      });
    },
  });

  const form = useForm({
    initialValues: profile && {
      fathersname: profile?.fathersname ?? "",
      firstname: profile?.firstname ?? "",
      id: profile?.id ?? "",
      lastname: profile?.lastname ?? "",
      phoneNumber: profile?.phoneNumber ?? "",
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validate: zodResolver(validationSchema),
  });

  const handleSubmit = form.onSubmit(async (values) => {
    showLoadingNotification({
      notificationProps: {
        id: "update-current-user",
        title: "Обновление профиля",
        message: "Пожалуйста, подождите...",
      },
    });

    updateCurrentUserMutation(values);
  });

  return (
    <>
      <Box component="form" onSubmit={handleSubmit} id="profile-form">
        <Title mb="sm" order={4}>
          Данные профиля
        </Title>
        <Paper p="md" mb="md">
          <Grid columns={6}>
            <Grid.Col span={3}>
              <TextInput
                label="Имя"
                placeholder="Введите имя"
                {...form.getInputProps("firstname")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <TextInput
                label="Фамилия"
                placeholder="Введите фамилию"
                {...form.getInputProps("lastname")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <TextInput
                label="Отчество"
                placeholder="Введите отчество"
                {...form.getInputProps("fathersname")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <PersonalPhoneInput
                mask="+{7} (000) 000-00-00"
                placeholder="+7 (777) 777-77-77"
                label="Телефон"
                {...form.getInputProps("phoneNumber")}
              />
            </Grid.Col>
          </Grid>
        </Paper>
        <Title mb="sm" order={4}>
          Смена пароля
        </Title>
        <Paper p="md" mb="lg">
          <Grid>
            <Grid.Col>
              <PasswordInput
                label="Старый пароль"
                placeholder="Введите старый пароль"
                {...form.getInputProps("oldPassword")}
              />
            </Grid.Col>
            <Grid.Col>
              <PasswordInput
                label="Новый пароль"
                placeholder="Введите новый пароль"
                {...form.getInputProps("newPassword")}
              />
            </Grid.Col>
          </Grid>
          <Grid>
            <Grid.Col>
              <PasswordInput
                label="Подтверждение пароля"
                placeholder="Подтвердите новый пароль"
                {...form.getInputProps("confirmPassword")}
              />
            </Grid.Col>
          </Grid>
        </Paper>
      </Box>
      <Title mb="sm" order={4}>
        Информация о последнем подключении
      </Title>
      <Paper p="md">
        {profileHistory && (
          <Box>
            <Stack>
              <Group gap="xs">
                <Group wrap="nowrap" gap={3}>
                  <IconCircleCheck />
                  <Text fw={500}>Статус последнего подключения:</Text>
                </Group>
                <Text> {profileHistory.access}</Text>
              </Group>

              <Group gap="xs">
                <Group wrap="nowrap" gap={3}>
                  <IconClockHour10 />
                  <Text fw={500}>Время последнего подключения :</Text>
                </Group>
                <Text>
                  {formatDateWithTime(profileHistory.time, {
                    showTime: true,
                  })}
                </Text>
              </Group>

              <Group gap="xs">
                <Group wrap="nowrap" gap={3}>
                  <IconCurrentLocation />
                  <Text fw={500}>Порт последнего подключения:</Text>
                </Group>
                <Text> {profileHistory.ipAddress}</Text>
              </Group>

              <Group gap="xs">
                <Group wrap="nowrap" gap={3}>
                  <IconExclamationCircle />
                  <Text fw={500}> Количество попыток подключения:</Text>
                </Group>
                <Text> {profileHistory.failedAttempt}</Text>
              </Group>
            </Stack>
          </Box>
        )}
      </Paper>
    </>
  );
};

const PersonalPhoneInput = InputBase.withProps({
  mask: "+{7} ({7}00) 000-00-00",
  component: IMaskInput,
});
