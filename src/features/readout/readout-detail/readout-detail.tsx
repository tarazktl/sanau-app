"use client";

import { useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  Fieldset,
  Grid,
  Group,
  Paper,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import { IconFileExcel, IconLogs } from "@tabler/icons-react";
import { useParams } from "next/navigation";
import {
  parseAsBoolean,
  parseAsString,
  useQueryState,
  useQueryStates,
} from "nuqs";

import { getMeterInfo, getReadoutExcel } from "@/entities/readout/api";
import { IReadoutFilterToken } from "@/entities/readout/types";
import { MeterAttachmentDrawer } from "./ui/attachment-drawer";
import { EventDrawer } from "./ui/event-drawer";
import { MeterSelect, ReadoutDetailTable } from "./ui";
import { Chart } from "./ui/chart";
import { RelaySwitch } from "./ui/rele-switch";
import { ReadoutFilterList } from "../readout-right-section/ui/filter-list";
import { useDrawerStore } from "./lib/drawer-store";
import {
  ACTIVE_SELECTED_METER_ID,
  DEVICE_TYPE,
  IconDocument,
  IS_SELECTED_ALL,
  TReactFC,
  TElectricDeviceType,
  formatDateWithTime,
  useQueryParam,
} from "@/shared";
import { useLastMeterByTypeStore } from "@/features/readout/hooks/useLastMeterByType.store";

const DEVICE_TYPE_MAP: Record<string, TElectricDeviceType> = {
  network: "network",
  gprs: "gprsMeter",
  uspd: "uspdMeter",
  otan: "otan",
  dinrail: "dinrail",
  lorawan: "lorawan",
  bluetooth: "bluetooth",
  "alpha-meter": "alpha-meter",
  "dlms-otan": "dlms-otan",
  "dlms-uspd": "dlms-uspd",
};

interface ReadoutDetailProps {
  infiniteReadoutData: any;
  fetchNextPage: () => void;
  totalElements: number;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  deviceTypesInfo: IReadoutFilterToken[];
  queryParams: {
    dateFrom: string;
    dateTo: string;
    timeType: string;
    token: string;
  };
}

export const ReadoutDetail: TReactFC<ReadoutDetailProps> = ({
  infiniteReadoutData,
  fetchNextPage,
  totalElements,
  isLoading,
  isFetchingNextPage,
  deviceTypesInfo,
  queryParams,
}) => {
  const { open, openEventDrawer } = useDrawerStore();
  const { meterType } = useParams();

  const [isSelectAll, setIsSelectAll] = useQueryState(
    IS_SELECTED_ALL,
    parseAsBoolean.withDefault(false)
  );
  const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
    defaultValue: "all",
  });
  const [activeSelectedMeterId, setActiveSelectedMeterId] = useQueryState(
    ACTIVE_SELECTED_METER_ID,
    { defaultValue: "" }
  );

  const period = useQueryParam("period") ?? "DAILY";

  console.log("queryParams", queryParams);

  // агрегированная форма по данным типов/счетчиков
  const shape = useMemo(() => {
    const nonEmpty = deviceTypesInfo.filter(
      (d) => (d.meterIds?.length ?? 0) > 0
    );
    const typeCount = nonEmpty.length;
    const totalMeters = nonEmpty.reduce(
      (acc, d) => acc + d.meterIds.length,
      0
    );

    const firstType = nonEmpty[0]?.deviceType ?? "";
    const firstMeterId = nonEmpty[0]?.meterIds?.[0]?.meterId ?? "";

    const byType = Object.fromEntries(
      nonEmpty.map((d) => [d.deviceType, d.meterIds.map((m) => m.meterId)])
    ) as Record<string, string[]>;

    const allIds = nonEmpty.flatMap((d) =>
      d.meterIds.map((m) => m.meterId)
    );

    return {
      typeCount,
      totalMeters,
      isSingleType: typeCount === 1,
      isSingleMeter: totalMeters === 1,
      firstType,
      firstMeterId,
      byType,
      allIds,
    };
  }, [deviceTypesInfo]);

  // опции типа (если один тип, но много счётчиков — показываем "Все счётчики")
  const deviceTypeOptions = useMemo(() => {
    const base = deviceTypesInfo.map((d) => ({
      value: d.deviceType,
      label: d.deviceTypeName,
    }));

    const shouldShowAll =
      shape.typeCount > 1 || (shape.typeCount === 1 && shape.totalMeters > 1);

    const allLabel =
      shape.typeCount > 1 ? "Все типы приборов учета" : "Все счётчики";

    return shouldShowAll ? [{ value: "all", label: allLabel }, ...base] : base;
  }, [deviceTypesInfo, shape.typeCount, shape.totalMeters]);

  // список счетчиков для текущего типа
  const currentDeviceMeters = useMemo(
    () =>
      deviceType === "all"
        ? []
        : deviceTypesInfo.find((d) => d.deviceType === deviceType)?.meterIds ??
          [],
    [deviceTypesInfo, deviceType]
  );

  const { getLast, setLast } = useLastMeterByTypeStore();

  // авто-инициализация: ровно один счётчик — выберем его (и отключим "Все")
  useEffect(() => {
    if (shape.isSingleMeter) {
      if (deviceType !== shape.firstType) setDeviceType(shape.firstType);
      if (activeSelectedMeterId !== shape.firstMeterId)
        setActiveSelectedMeterId(shape.firstMeterId);
      if (isSelectAll) setIsSelectAll(false);
      if (shape.firstType && shape.firstMeterId)
        setLast(shape.firstType, shape.firstMeterId);
      return;
    }

    // один тип, много счётчиков — если тип не выбран и не "все", установим тип
    if (shape.typeCount === 1 && !deviceType && !isSelectAll) {
      setDeviceType(shape.firstType);
      setIsSelectAll(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    shape.isSingleMeter,
    shape.typeCount,
    shape.firstType,
    shape.firstMeterId,
    deviceType,
    activeSelectedMeterId,
    isSelectAll,
    setDeviceType,
    setActiveSelectedMeterId,
    setIsSelectAll,
    setLast,
  ]);

  // идемпотентное восстановление выбранного счётчика при смене типа/списка
  const reconciledKeyRef = useRef<string>("");
  useEffect(() => {
    if (!deviceType || deviceType === "all") {
      reconciledKeyRef.current = "";
      return;
    }

    const key = `${deviceType}:${currentDeviceMeters
      .map((m) => m.meterId)
      .join(",")}`;
    if (reconciledKeyRef.current === key) return;

    const hasCurrent =
      !!activeSelectedMeterId &&
      currentDeviceMeters.some((m) => m.meterId === activeSelectedMeterId);

    if (hasCurrent) {
      reconciledKeyRef.current = key;
      return;
    }

    const last = getLast(deviceType);
    let nextId = "";
    if (last && currentDeviceMeters.some((m) => m.meterId === last)) {
      nextId = last;
    } else {
      nextId = "";
    }

    if (nextId !== (activeSelectedMeterId ?? "")) {
      setActiveSelectedMeterId(nextId);
      if (nextId) setLast(deviceType, nextId);
    }
    reconciledKeyRef.current = key;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceType, currentDeviceMeters]);

  // детали прибора (только когда не "все" и есть выбранный)
  const { data: detailMeterInfo } = useQuery({
    queryKey: ["detail-meter-info", activeSelectedMeterId, deviceType],
    queryFn: () => {
      const key = DEVICE_TYPE_MAP[deviceType as string] ?? "network";
      return getMeterInfo(activeSelectedMeterId as string, key);
    },
    enabled:
      !!deviceType &&
      deviceType !== "all" &&
      !!activeSelectedMeterId &&
      !isSelectAll,
  });

  // экспорт
  const { mutate: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: getReadoutExcel,
    onSuccess: (file) => {
      const blob = new Blob([file]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const df = queryParams.dateFrom?.slice(0, 10) ?? "";
      const dt = queryParams.dateTo?.slice(0, 10) ?? "";
      link.download = `Считывание_${String(meterType ?? "meter")}_${df}_${dt}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    onError: (error: any) => {
      console.error("Export error:", error?.message ?? error);
    },
  });

  const handleExportExcel = () => {
    const meterIds =
      isSelectAll || deviceType === "all"
        ? deviceTypesInfo.flatMap((d) => d.meterIds.map((m) => m.meterId))
        : activeSelectedMeterId
        ? [activeSelectedMeterId]
        : [];
    if (meterIds.length === 0) return;

    exportExcel({
      meterType: String(meterType ?? ""),
      dateFrom: queryParams.dateFrom ?? "",
      dateTo: queryParams.dateTo ?? "",
      timeType: period ?? "",
      token: queryParams.token ?? "",
      meterIds,
    });
  };

  return (
    <Box>
      <Paper
        p="sm"
        mb="md"
        pos="sticky"
        top={0}
        bg="#fff"
        style={{ zIndex: 100, boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}
      >
        <ReadoutFilterList />
      </Paper>

      <Paper p="sm" mb="md">
        <Grid>
          <Grid.Col span="auto">
            <Stack>
              <Select
                value={deviceType || null}
                onChange={(val) => {
                  const next = val ?? "";
                  if (next === "all") {
                    setIsSelectAll(true);
                    setDeviceType("all");
                    setActiveSelectedMeterId("");
                  } else {
                    setIsSelectAll(false);
                    setDeviceType(next);
                    setActiveSelectedMeterId("");
                  }
                }}
                data={deviceTypeOptions}
                label="Тип прибора учета"
                placeholder="Выберите тип прибора учета"
              />
            </Stack>
          </Grid.Col>

          <Grid.Col span="auto">
            <Stack>
              <MeterSelect
                disabled={isSelectAll || deviceType === "all" || !deviceType}
                defaultValue={
                  isSelectAll || deviceType === "all"
                    ? ""
                    : currentDeviceMeters.find(
                        (m) => m.meterId === activeSelectedMeterId
                      )?.meterId ?? ""
                }
                meterIds={currentDeviceMeters}
                onChange={(val) => {
                  const v = val ?? "";
                  setActiveSelectedMeterId(v);
                  if (deviceType && deviceType !== "all" && v) {
                    setLast(String(deviceType), v);
                  }
                }}
              />
            </Stack>
          </Grid.Col>
        </Grid>

        {!isSelectAll && deviceType && deviceType !== "all" && (
          <Grid mt="sm">
            <Grid.Col span={6}>
              <Fieldset
                h={"100%"}
                legend={<Text fw={600} fz={13}>Прибор учета</Text>}
              >
                <MeterAttachmentDrawer />
                <EventDrawer deviceType={deviceType} />
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text fz={13}>Название прибора учета:</Text>
                    <Text c="dimmed" fz={13}>
                      {
                        currentDeviceMeters.find(
                          (m) => m.meterId === activeSelectedMeterId
                        )?.title ?? "-"
                      }
                    </Text>
                  </Group>

                  <RelaySwitch
                    deviceType={deviceType}
                    activeSelectedMeterId={activeSelectedMeterId}
                  />

                  <Group justify="space-between">
                    <Text fz={13}>Тип прибора учета:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.type ?? "-"}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Дата поверки:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.checkTime
                        ? formatDateWithTime(detailMeterInfo.checkTime)
                        : "-"}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Начало эксплуатации:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.startTime
                        ? formatDateWithTime(detailMeterInfo.startTime)
                        : "-"}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Автосчитывание:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.avtoCounter ?? "-"}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Изготовитель:</Text>
                    <Text c="dimmed" fz={13}>
                      {detailMeterInfo?.manufacturer ?? "-"}
                    </Text>
                  </Group>
                </Stack>

                <Group wrap="nowrap" gap="xs" mt="xs">
                  <Button
                    variant="light"
                    color="green"
                    fullWidth
                    onClick={openEventDrawer}
                    leftSection={<IconLogs size={18} />}
                  >
                    Журнал событий
                  </Button>
                  <Button
                    variant="light"
                    color="blue"
                    fullWidth
                    onClick={open}
                    leftSection={<IconDocument />}
                  >
                    Документы
                  </Button>
                </Group>
              </Fieldset>
            </Grid.Col>

            <Grid.Col span={6}>
              <Fieldset
                h={"100%"}
                legend={<Text fw={600} fz={13}>Контрагент</Text>}
              >
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text fz={13}>Вид:</Text>
                    <Text c="dimmed" fz={13}>{detailMeterInfo?.vid ?? "-"}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>ФИО:</Text>
                    <Text c="dimmed" fz={13}>{detailMeterInfo?.fio ?? "-"}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Адрес:</Text>
                    <Text c="dimmed" fz={13}>{detailMeterInfo?.address ?? "-"}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Организация:</Text>
                    <Text c="dimmed" fz={13}>-</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fz={13}>Лицевой счет:</Text>
                    <Text c="dimmed" fz={13}>{detailMeterInfo?.personalAccountNumber ?? "-"}</Text>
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
        <Group justify="end" mt="md">
          <Button
            variant="light"
            loading={isExporting}
            disabled={isExporting || (infiniteReadoutData?.length ?? 0) === 0}
            color="blue"
            leftSection={<IconFileExcel />}
            onClick={handleExportExcel}
          >
            Экспорт в Excel
          </Button>
        </Group>
      </Paper>
    </Box>
  );
};
