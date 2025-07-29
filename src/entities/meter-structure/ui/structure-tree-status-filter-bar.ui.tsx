"use client";

import { TReactFC } from "@/shared";
import { ColorSwatch, Group, SegmentedControl, Stack, Text } from "@mantine/core";
import { IconCircleFilled } from "@tabler/icons-react";
import { parseAsString, useQueryStates } from "nuqs";
import { useQuery } from "@tanstack/react-query";
import { getMetersCount } from "@/entities/service/api/service-api";

export const StructureTreeStatusFilterBar: TReactFC = () => {
  const [queryParams, setQueryParams] = useQueryStates({
    meterStatus: parseAsString.withDefault("ALL"),
  });

  const { data: meterData } = useQuery({
    queryKey: ["meter-count"],
    queryFn: getMetersCount,
  });

  const total = meterData?.totalCount?.reduce((sum, item) => sum + item.total, 0) || 0;
  const active = meterData?.totalCount?.reduce((sum, item) => sum + item.active, 0) || 0;
  const inactive = meterData?.totalCount?.reduce((sum, item) => sum + item.inactive, 0) || 0;

  const meterStatusOptions = [
    {
      value: "ALL",
      label: (
        <Stack gap={4} align="center">
          <Group gap={4} align="center"> 
          <ColorSwatch color="var(--mantine-color-blue-5) " size={10} />
          <Text size="xs">Все </Text>
          </Group>
          <Text size="xs">({total})</Text>
        </Stack>
      ),
    },
    {
      value: "ACTIVE",
      label: (
        <Stack gap={4} align="center">
          <Group gap={4} align="center"> 
          <ColorSwatch color="var(--mantine-color-green-5) " size={10} />
          <Text size="xs">Активные </Text>
          </Group>
          <Text size="xs">({active})</Text>
        </Stack>
      ),
    },
    {
      value: "INACTIVE",
      label: (
        <Stack gap={4} align="center">
          <Group gap={4} align="center"> 
          <ColorSwatch color="var(--mantine-color-red-5) " size={10} />
          <Text size="xs">Неактивные </Text>
          </Group>
          <Text size="xs">({inactive})</Text>
        </Stack>
      ),
    },
  ];

  const onChange = (value: string) => {
    setQueryParams({ meterStatus: value });
  };

  return (
    <SegmentedControl
      mb="xs"
      fullWidth
      value={queryParams.meterStatus || "ALL"}
      onChange={onChange}
      data={meterStatusOptions}
    />
  );
};
