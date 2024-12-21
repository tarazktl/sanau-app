"use client";

import { getServiceStatus } from "@/entities/service/api/service-api";
import { IServiceStatus } from "@/entities/service/types/service-status";
import { TReactFC } from "@/shared";
import {
  Box,
  Card,
  ColorSwatch,
  Group,
  Stack,
  Switch,
  useMantineTheme,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";

interface IServiceButtonProps {
  service: IServiceStatus;
}

export const ServiceButton: TReactFC<IServiceButtonProps> = ({ service }) => {
  const theme = useMantineTheme();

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
          labelPosition="left"
        />
      </Group>
    </Card>
  );
};
