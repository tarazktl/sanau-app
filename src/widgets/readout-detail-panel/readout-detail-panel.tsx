"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import {
  getReadout,
  getReadoutFilterToken,
  getReadoutIntegration,
} from "@/entities/readout/api";
import {
  IElectricReadout,
  IGasReadout,
  IWarmReadout,
  IWaterReadout,
} from "@/entities/readout/types";
import { ReadoutDetail } from "@/features/readout/readout-detail/readout-detail";
import {
  ACTIVE_SELECTED_METER_ID,
  DEVICE_TYPE,
  HeaderTitle,
  ICON_SIZE,
  IS_SELECTED_ALL,
  SELECTED_METER,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TMeterType,
  TReactFC,
  useQueryParam,
} from "@/shared";
import { Box, Button, Group, LoadingOverlay } from "@mantine/core";
import { IconSettingsAutomation } from "@tabler/icons-react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { parseAsBoolean, useQueryState } from "nuqs";
import { useEffect, useMemo } from "react";
import { useSelectedMetersStore } from "@/features/readout/readout-detail/lib/selected-meters-store";

export const ReadoutDetailPanel: TReactFC = () => {
  const { meterType } = useParams();
  const queryClient = useQueryClient();

  // из таблицы выделенные id (zustand)
  const selectedMeterIds = useSelectedMetersStore((s) => s.selectedMeterIds);

  // query-параметры
  const activeSelectedMeterId = useQueryParam(ACTIVE_SELECTED_METER_ID);
  const selectedStructure = useQueryParam(SELECTED_METER);
  const dateFrom = useQueryParam("dateFrom");
  const dateTo = useQueryParam("dateTo");
  const token = useQueryParam("token");
  const period = useQueryParam("period") ?? "DAILY";
  const param = useQueryParam("param") ?? "ALL";

  const [isSelectAll] = useQueryState(
    IS_SELECTED_ALL,
    parseAsBoolean.withDefault(false)
  );
  const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
    defaultValue: "",
  });

  // токены по типам
  const { data: tokenData } = useQuery({
    queryKey: ["token", token],
    queryFn: () => getReadoutFilterToken({ meterIdsToken: token as string }),
    enabled: !!token,
  });

  // первичная инициализация deviceType (если "все" не выбрано)
  useEffect(() => {
    if (!deviceType && tokenData?.data?.length && !isSelectAll) {
      setDeviceType(tokenData.data[0].deviceType);
    }
  }, [deviceType, isSelectAll, tokenData, setDeviceType]);

  // эффективный тип только для API (URL не трогаем)
  const effectiveDeviceType =
    deviceType === "all"
      ? tokenData?.data?.[0]?.deviceType ?? ""
      : deviceType;

  // все id из tokenData (fallback для режима "Все")
  const allIdsFromToken = useMemo(
    () =>
      tokenData?.data?.flatMap((d) =>
        d.meterIds.map((m) => m.meterId)
      ) ?? [],
    [tokenData]
  );

  // итоговые meterIds для интеграции
  const meterIdsToReadout = useMemo(() => {
    const fromActive = activeSelectedMeterId ? [activeSelectedMeterId] : [];
    const fromTable = selectedMeterIds ?? [];

    if (isSelectAll) {
      const src = fromTable.length ? fromTable : allIdsFromToken;
      return Array.from(new Set(src));
    }
    return fromActive.length ? fromActive : Array.from(new Set(fromTable));
  }, [isSelectAll, activeSelectedMeterId, selectedMeterIds, allIdsFromToken]);

  // интеграция считывания
  const { mutateAsync, isPending } = useMutation({
    mutationKey: ["readout-integration"],
    mutationFn: getReadoutIntegration,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Считывание показаний",
          message: "Показания успешно считаны",
        },
      });
      queryClient.invalidateQueries({
        queryKey: [
          "readout-data",
          activeSelectedMeterId,
          dateFrom,
          dateTo,
          period,
          isSelectAll,
          effectiveDeviceType,
          param,
        ],
      });
    },
    onError: (error: any) => {
      showErrorNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Ошибка считывания показаний",
          message: error?.message ?? "Не удалось считать показания",
        },
      });
    },
  });

  const handleReadoutIntegration = async () => {
    if (!dateFrom || !dateTo) {
      showErrorNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Считывание показаний",
          message: "Заполните даты",
        },
      });
      return;
    }
    if (!meterIdsToReadout.length) {
      showErrorNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Считывание показаний",
          message: "Не выбраны счётчики",
        },
      });
      return;
    }

    showLoadingNotification({
      notificationProps: {
        id: "readout-integration",
        title: "Считывание показаний",
        message: "Пожалуйста, подождите...",
      },
    });

    await mutateAsync({
      dateFrom,
      dateTo,
      timeType: period,
      meterIds: meterIdsToReadout,
      meterType: meterType as TMeterType,
      parameterValue: param,
    });
  };

  console.log("tokenData", tokenData);

  console.log("isSelectAll", (tokenData?.data.find(
    (item) => item.deviceType === effectiveDeviceType
  )?.token as string));

  // чтение (инфинити)
  const getInfiniteReadout = ({ pageParam }: { pageParam: number }) =>
    getReadout({
      token: isSelectAll ? token as string : "",
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      meterType: meterType as TMeterType,
      page: pageParam,
      parameterValue: param,
      timeType: period,
      deviceType: effectiveDeviceType,
      meterId: isSelectAll ? null : activeSelectedMeterId,
    });

  const {
    data: readoutData,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: [
      "readout-data",
      activeSelectedMeterId,
      dateFrom,
      dateTo,
      period,
      isSelectAll,
      effectiveDeviceType,
      param,
    ],
    initialPageParam: 0,
    getNextPageParam: (_lastPage, allPages) => allPages.length * 1,
    queryFn: getInfiniteReadout,
    enabled: !!dateFrom && !!dateTo,
  });

  const infiniteReadoutData =
    readoutData?.pages.reduce<
      (IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout)[]
    >((acc, page) => {
      if (!page.data) return acc;
      return acc.concat(page.data);
    }, []) ?? [];

  const totalElements = readoutData?.pages[0]?.elementsSize ?? 0;

  return (
    <Box pos="relative">
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle
            title="Считывание показаний"
            href={`/readout/${meterType}?selectedStructure=${selectedStructure}`}
          />
          <Group>
            <Button
              disabled={isPending || !dateFrom || !dateTo}
              onClick={handleReadoutIntegration}
              leftSection={<IconSettingsAutomation size={ICON_SIZE} />}
            >
              Считать показания
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>

      <LoadingOverlay
        visible={isPending}
        zIndex={10}
        overlayProps={{ radius: "sm", blur: 2 }}
      />

      {tokenData?.data && (
        <ReadoutDetail
          queryParams={{
            dateFrom: dateFrom as string,
            dateTo: dateTo as string,
            timeType: period,
            token: isSelectAll ? token as string : "",
          }}
          infiniteReadoutData={infiniteReadoutData}
          fetchNextPage={fetchNextPage}
          totalElements={totalElements}
          isLoading={isLoading}
          isFetchingNextPage={isFetchingNextPage}
          deviceTypesInfo={tokenData.data}
        />
      )}
    </Box>
  );
};
