import {
  ACTIVE_SELECTED_METER_ID,
  DEVICE_TYPE,
  formatDateWithTime,
  IconDocument,
  IS_SELECTED_ALL,
  SELECTED_METERS,
  TElectricDeviceType,
  TReactFC,
} from "@/shared";
import { HintPopover } from "@/shared/components/hint-popover";
import {
  Paper,
  Grid,
  Stack,
  Group,
  Checkbox,
  Fieldset,
  TextInput,
  Text,
  Button,
  Box,
  Select,
} from "@mantine/core";
import { ReadoutFilterList } from "../readout-right-section/ui/filter-list";
import { MeterSelect, ReadoutDetailTable } from "./ui";
import { Chart } from "./ui/chart";
import { ReleSwitch } from "./ui/rele-switch";
import { parseAsBoolean, useQueryState } from "nuqs";
import { useQuery } from "@tanstack/react-query";
import { getMeterInfo, getMeterInfoByMeterIds } from "@/entities/readout/api";
import { useMemo } from "react";
import { MeterAttachmentDrawer } from "./ui/attachment-drawer";
import { useDrawerStore } from "./lib/drawer-store";
import { IReadoutFilterToken } from "@/entities/readout/types";
import { match } from "ts-pattern";

interface ReadoutDetailProps {
  infiniteReadoutData: any;
  fetchNextPage: () => void;
  totalElements: number;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  deviceTypesInfo: IReadoutFilterToken[];
}

export const ReadoutDetail: TReactFC<ReadoutDetailProps> = ({
  infiniteReadoutData,
  fetchNextPage,
  totalElements,
  isLoading,
  isFetchingNextPage,
  deviceTypesInfo,
}) => {
  const [isSelectAll, setIsSelectAll] = useQueryState(
    IS_SELECTED_ALL,
    parseAsBoolean.withDefault(false)
  );

  const { open } = useDrawerStore();

  const [activeSelectedMeterId, setActiveSelectedMeterId] = useQueryState(
    ACTIVE_SELECTED_METER_ID,
    {
      defaultValue: "",
    }
  );
  // const [selectedMeters] = useQueryState(SELECTED_METERS, {
  //   defaultValue: "",
  // });

  const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
    defaultValue: deviceTypesInfo[0].deviceType,
  });

  // const { data: metersInfo } = useQuery({
  //   queryKey: ["meters-info", selectedMeters],
  //   queryFn: () => getMeterInfoByMeterIds(selectedMeters as string),
  //   enabled: !!selectedMeters,
  // });

  // const activeMeterInfo = useMemo(() => {
  //   return metersInfo?.find((meter) => meter.id === activeSelectedMeterId);
  // }, [activeSelectedMeterId, metersInfo]);

  //TODO: Переделать на более универсальный вариант
  const { data: detailMeterInfo } = useQuery({
    queryKey: ["detail-meter-info", activeSelectedMeterId],
    queryFn: () =>
      getMeterInfo(
        activeSelectedMeterId as string,
        match(deviceType)
          .with("network", () => "network")
          .with("gprs", () => "gprsMeter")
          .with("uspd", () => "uspdMeter")
          .with("otan", () => "otan")
          .with("dinrail", () => "dinrail")
          .with("lorawan", () => "lorawan")
          .with("bluetooth", () => "bluetooth")
          .with("alpha-meter", () => "alpha-meter")
          .with("dlms-otan", () => "dlms-otan")
          .with("dlms-uspd", () => "dlms-uspd")
          .otherwise(() => "network") as TElectricDeviceType
      ),
    enabled: !!deviceType && !isSelectAll,
  });

  console.log("detailMeterInfo = ", detailMeterInfo);

  return (
    <Box>
      <Paper
        p="sm"
        mb="md"
        pos="sticky"
        top={0}
        bg="#fff"
        style={{ zIndex: 100, boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.05)" }}
      >
        <ReadoutFilterList />
      </Paper>

      <Paper p="sm" mb="md">
        <Group align="center" gap="xs" mb="md">
          <Checkbox
            checked={isSelectAll}
            onChange={(event) => {
              setIsSelectAll(event.currentTarget.checked);
              setActiveSelectedMeterId(null);
            }}
            label="Считать показания со всех счетчиков (для выбранного типа прибора учета)"
          />
          <HintPopover
            text="При выборе этой опции будут показаны показания со всех выбранных счетчиков и вы не можете управлять реле "
            openPopover="hover"
          />
        </Group>
        <Grid>
          <Grid.Col span="auto">
            <Stack>
              <Select
                value={deviceType}
                onChange={(val) => {
                  setDeviceType(val);
                  setActiveSelectedMeterId(null);
                }}
                data={deviceTypesInfo.map((deviceTypeInfo) => ({
                  value: deviceTypeInfo.deviceType,
                  label: deviceTypeInfo.deviceTypeName,
                }))}
                //disabled={isSelectAll}
                label="Тип прибора учета"
                placeholder="Выберите тип прибора учета"
              />
            </Stack>
          </Grid.Col>
          <Grid.Col span="auto">
            <Stack>
              <MeterSelect
                disabled={isSelectAll || deviceType.length === 0}
                defaultValue={
                  isSelectAll
                    ? ""
                    : deviceTypesInfo
                        .find(
                          (deviceTypeInfo) =>
                            deviceTypeInfo.deviceType === deviceType
                        )
                        ?.meterIds.find(
                          (meter) => meter.meterId === activeSelectedMeterId
                        )?.meterId ?? ""
                }
                meterIds={
                  deviceTypesInfo.find(
                    (deviceTypeInfo) => deviceTypeInfo.deviceType === deviceType
                  )?.meterIds ?? []
                }
              />
            </Stack>
          </Grid.Col>
        </Grid>

        {!isSelectAll && (
          <Grid>
            <Grid.Col span={6}>
              <Fieldset
                h={"100%"}
                legend={
                  <Text fw={600} fz={13}>
                    Прибор учета
                  </Text>
                }
              >
                <MeterAttachmentDrawer />
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text fz={13}>Название прибора учета:</Text>
                    <Text c="dimmed" fz={13}>
                      {
                        deviceTypesInfo
                          .find(
                            (deviceTypeInfo) =>
                              deviceTypeInfo.deviceType === deviceType
                          )
                          ?.meterIds.find(
                            (meter) => meter.meterId === activeSelectedMeterId
                          )?.title
                      }
                    </Text>
                  </Group>
                  <ReleSwitch />

                  <Group justify="space-between">
                    <Text fz={13}>Тип прибора учета:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.type}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Дата поверки:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.checkTime &&
                        formatDateWithTime(detailMeterInfo?.checkTime, {
                          useSlashFormat: true,
                        })}
                    </Text>
                  </Group>

                  <Group justify="space-between">
                    <Text fz={13}>Начало эксплуатации:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.startTime &&
                        formatDateWithTime(detailMeterInfo?.startTime, {
                          useSlashFormat: true,
                        })}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Автосчитывание:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.avtoCounter}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Изготовитель:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.manufacturer}
                    </Text>
                  </Group>
                </Stack>
                <Group justify="center">
                  <Button
                    variant="light"
                    onClick={open}
                    leftSection={<IconDocument />}
                  >
                    Посмотреть приложенные документы
                  </Button>
                </Group>
              </Fieldset>
            </Grid.Col>
            <Grid.Col span={6}>
              <Fieldset
                h={"100%"}
                legend={
                  <Text fw={600} fz={13}>
                    Контрагент
                  </Text>
                }
              >
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text fz={13}>Вид:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.vid ?? "-"}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>ФИО:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.fio ?? "-"}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Адрес:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.address ?? "-"}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Организация:</Text>
                    <Text c="dimmed" fz={13}>
                      -
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Лицевой счет:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.personalAccountNumber ?? "-"}
                    </Text>
                  </Group>
                </Stack>
              </Fieldset>
            </Grid.Col>
          </Grid>
        )}
      </Paper>

      <Chart readoutData={infiniteReadoutData as any} isLoading={isLoading} />
      <Paper p="sm">
        <ReadoutDetailTable
          fetchNextPage={fetchNextPage}
          totalElements={totalElements}
          isLoading={isLoading || isFetchingNextPage}
          readoutData={infiniteReadoutData ?? []}
        />
      </Paper>
    </Box>
  );
};
