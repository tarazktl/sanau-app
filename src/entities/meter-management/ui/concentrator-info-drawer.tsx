import { getGroupById } from "@/entities/configuration/api/configuration-api";
import { DEVICE_TYPE, formatDateWithTime } from "@/shared";
import { TReactFC } from "@/shared/types/react";
import {
  Divider,
  Drawer,
  Group,
  Stack,
  Title,
  Text,
  Center,
  Loader,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { match, P } from "ts-pattern";
import { useFolderStructureTreeStore } from "../lib/config-structure-tree";
import { useQueryState } from "nuqs";

interface IConcentratorInfoDrawerProps {}

export const ConcentratorInfoDrawer: TReactFC = () => {
  const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
    defaultValue: "",
  });

  const {
    openedConcentratorInfoDrawer,
    closeConcentratorInfoDrawer,
    openedConcentratorInfoDrawerId,
  } = useFolderStructureTreeStore();

  const { data: info, isLoading } = useQuery({
    queryKey: ["concentrator-info", openedConcentratorInfoDrawerId, deviceType],
    queryFn: () =>
      getGroupById({
        id: openedConcentratorInfoDrawerId ?? "",
        deviceType,
      }),
    enabled: !!openedConcentratorInfoDrawerId,
  });

  return (
    <Drawer
      opened={openedConcentratorInfoDrawer}
      onClose={closeConcentratorInfoDrawer}
    >
      {match({
        isLoading: isLoading as boolean,
        info,
      })
        .with({ isLoading: true }, () => (
          <Center>
            <Loader />
          </Center>
        ))
        .with({ info: P.nullish }, () => (
          <Center>
            <Text>Информация не найдена</Text>
          </Center>
        ))
        .otherwise(() => (
          <Stack>
            <Title order={4}> Прибор учета</Title>
            <Stack gap="xs">
              <Group p={"xs"} justify="space-between">
                <Text>Наименование Apn:</Text>
                <Text c={"gray"}>{info?.apnName ? info?.apnName : "-"}</Text>
              </Group>
              <Divider />
              <Group p={"xs"} justify="space-between">
                <Text>Наименование:</Text>
                <Text c={"gray"}>{info?.name ? info?.name : "-"}</Text>
              </Group>
              <Divider />
              <Group p={"xs"} justify="space-between">
                <Text>IP адрес:</Text>
                <Text c={"gray"}>{info.ip ? info.ip : "-"}</Text>
              </Group>
              <Divider />
              <Group p={"xs"} justify="space-between">
                <Text>Порт:</Text>
                <Text c={"gray"}>{info.port ? info.port : "-"}</Text>
              </Group>
              <Divider />
              <Group p={"xs"} justify="space-between">
                <Text>Тип счетчика:</Text>
                <Text c={"gray"}>{info.type ? info.type : "-"}</Text>
              </Group>
              <Divider />
              <Group p={"xs"} justify="space-between">
                <Text>Тип подключения:</Text>
                <Text c={"gray"}>PLC</Text>
              </Group>
              <Group p={"xs"} justify="space-between">
                <Text>Дата добавлений в систему:</Text>
                <Text c={"gray"}>
                  {info.createdAt ? formatDateWithTime(info.createdAt) : "-"}
                </Text>
              </Group>
              <Group p={"xs"} justify="space-between" wrap="nowrap">
                <Text>Дата последней проверки:</Text>
                <Text c={"gray"}>
                  {info.lastSeenAt ? formatDateWithTime(info.lastSeenAt) : "-"}
                </Text>
              </Group>
              <Divider />
            </Stack>
          </Stack>
        ))}
    </Drawer>
  );
};
