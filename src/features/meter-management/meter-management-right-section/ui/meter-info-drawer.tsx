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
import { useQueryState } from "nuqs";
import { getMeter } from "@/entities/meter-management/api/device-meter-api";
import { useMeterStore } from "../lib/meter-store";

export const MeterInfoDrawer: TReactFC = () => {
  const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
    defaultValue: "",
  });

  const {
    openedMeterInfoDrawer,
    openedMeterInfoDrawerId,
    setOpenedMeterInfoDrawer,
    setOpenedMeterInfoDrawerId,
  } = useMeterStore();

  const { data: info, isLoading } = useQuery({
    queryKey: ["Meter-info", openedMeterInfoDrawerId, deviceType],
    queryFn: () =>
      getMeter({
        id: openedMeterInfoDrawerId ?? "",
        deviceTypeCode: deviceType ?? "",
      }),
    select: (data) => {
      return data.map((item) => ({
        title: item.title,
        value:
          item.title.includes("updated_at") || item.title.includes("created_at")
            ? formatDateWithTime(item.value, {
                showTime: true,
              })
            : item.value,
      }));
    },
    enabled: !!openedMeterInfoDrawerId,
  });

  return (
    <Drawer
      size="lg"
      position="right"
      title={`Информация о счетчике`}
      opened={openedMeterInfoDrawer}
      onClose={() => setOpenedMeterInfoDrawer(false)}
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
                height: `calc(100vh - 90px)`,
              }}
              withColumnBorders
              columns={[
                { title: "Поле", accessor: "title" },
                { title: "Значение", accessor: "value" },
              ]}
              records={
                info?.map((item: { title: string; value: string }) => ({
                  title: item.title,
                  value: item.value,
                })) ?? []
              }
            />
          </>
        ))}
    </Drawer>
  );
};
