"use client";

import {
  getServiceStatus,
  updateServiceStatus,
} from "@/entities/service/api/service-api";
import { IServiceStatus } from "@/entities/service/types/service-status";
import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import {
  Box,
  Card,
  ColorSwatch,
  Group,
  Stack,
  Switch,
  useMantineTheme,
} from "@mantine/core";
import { openConfirmModal } from "@mantine/modals";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

interface IServiceButtonProps {
  service: IServiceStatus;
}

export const ServiceButton: TReactFC<IServiceButtonProps> = ({ service }) => {
  const theme = useMantineTheme();
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () => updateServiceStatus(service.id),
    onSuccess: (data) => {
      showSuccessNotification({
        updateId: "update-service-status",
        notificationProps: {
          title: "Изменение статуса сервиса",
          message:
            data?.message ?? service.active
              ? "Сервис включен"
              : "Сервис отключен",
        },
      });
      queryClient.invalidateQueries({
        queryKey: ["service-status"],
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "update-service-status",
        notificationProps: {
          title: "Изменение статуса сервиса",
          message: error.message ?? "Ошибка при изменении статуса сервиса",
        },
      });
    },
  });

  const handleChange = () => {
    showLoadingNotification({
      notificationProps: {
        id: "update-service-status",
        title: "Изменение статуса сервиса",
        message: "Пожалуйста, подождите...",
      },
    });
    mutate();
  };

  const onOpenConfirmModal = () => {
    openConfirmModal({
      title: "Вы уверены?",
      children: service.active
        ? "Вы уверены, что хотите отключить сервис?"
        : "Вы уверены, что хотите включить сервис?",
      onConfirm: handleChange,
      labels: {
        confirm: service.active ? "Отключить" : "Включить",
        cancel: "Отмена",
      },
    });
  };

  return (
    <Card p="sm">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="xs" wrap="nowrap">
          <ColorSwatch
            color={service.active ? theme.colors.green[7] : theme.colors.red[7]}
            size={8}
          />
          <Box>
            {service.nameRu === "Мобильный сервис"
              ? "Моб.сервис"
              : service.nameRu}
          </Box>
        </Group>
        <Switch
          color="green"
          size="sm"
          checked={service.active}
          styles={{
            track: {
              backgroundColor: service.active ? theme.colors.green[7] : theme.colors.gray[5],
            },
          }}
          labelPosition="left"
          onClick={onOpenConfirmModal}
        />
      </Group>
    </Card>
  );
};
