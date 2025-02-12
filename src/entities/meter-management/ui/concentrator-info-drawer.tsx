import {
  getConcentratorInfoTableData,
  getGroupById,
} from "@/entities/configuration/api/configuration-api";
import { DEVICE_TYPE, formatDateWithTime, StyledDataTable } from "@/shared";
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
import { IconCircleX } from "@tabler/icons-react";
import { IconCircleCheck } from "@tabler/icons-react";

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
      getConcentratorInfoTableData({
        id: openedConcentratorInfoDrawerId ?? "",
        deviceType,
      }),
    select: (data) => {
      return data.map((item, index) => ({
        title: item.title,
        value:
          item.title.includes("updated_at") || item.title.includes("created_at")
            ? formatDateWithTime(item.value, {
                showTime: true,
              })
            : item.value,
        id: `concentrator-info-drawer-${index}`,
        key: `concentrator-info-drawer-${index}`,
      }));
    },
    enabled: !!openedConcentratorInfoDrawerId,
  });

  return (
    <Drawer
      opened={openedConcentratorInfoDrawer}
      onClose={closeConcentratorInfoDrawer}
      title={`Информация о концентраторе`}
      size="lg"
      position="right"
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
          <>
            <StyledDataTable
              highlightOnHover
              withBorder
              style={{
                height: `calc(100vh - 240px)`,
              }}
              withColumnBorders
              columns={[
                { title: "Поле", accessor: "title" },
                {
                  title: "Значение",
                  accessor: "value",
                  render: ({ value }) => {
                    if (value === true) {
                      return <IconCircleCheck size={18} color="green" />;
                    }

                    if (value === false) {
                      return <IconCircleX size={18} color="red" />;
                    }

                    return <Text size="xs">{value}</Text>;
                  },
                },
              ]}
              records={
                info?.map(
                  (item: {
                    title: string;
                    value: string;
                    id: string;
                    key: string;
                  }) => ({
                    title: item.title,
                    value: item.value,
                    id: item.id,
                    key: item.key,
                  })
                ) ?? []
              }
            />
          </>
        ))}
    </Drawer>
  );
};
