"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import {
  getMeterIdsToken,
  getReadoutIntegration,
} from "@/entities/readout/api";
import { paramSelectData } from "@/entities/readout/lib";
import { periodSelectData } from "@/entities/readout/lib/period-select-options";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { useSelectedMetersStore } from "@/features/readout/readout-detail/lib/selected-meters-store";
import { ReadoutLeftSection } from "@/features/readout/readout-left-section/readout-left-section.ui";
import { ReadoutRightSection } from "@/features/readout/readout-right-section/readout-right-section";
import {
  HeaderTitle,
  ICON_SIZE,
  MeterTypeTabs,
  SELECTED_METERS,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TMeterType,
  TReactFC,
} from "@/shared";
import { Box, Button, Grid, Group, LoadingOverlay, Title } from "@mantine/core";
import {
  IconArrowMoveRightFilled,
  IconSettingsAutomation,
  IconZoomScan,
} from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQueryState } from "nuqs";

export const ReadoutPanel: TReactFC = () => {
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );

  const {
    setSelectedMeters,
    setSelectedMeterIds,
    selectedMeters,
    selectedMeterIds,
  } = useSelectedMetersStore((state) => state);

  const params = useSearchParams();
  const { push } = useRouter();

  const { meterType } = useParams();
  const meterStatus = params.get("meterStatus") || "ALL";
  const selectedMeterIdFromStructure = params.get("selectedMeter");

  const [dateFrom] = useQueryState("dateFrom", {
    defaultValue: previousMonthDate.toISOString(),
  });
  const [dateTo] = useQueryState("dateTo", {
    defaultValue: new Date().toISOString(),
  });
  const [param] = useQueryState("param", {
    defaultValue: paramSelectData[meterType as TMeterType][0].value,
  });
  const [period] = useQueryState("period", {
    defaultValue: periodSelectData[meterType as TMeterType][0].value,
  });

  const { mutateAsync, isPending, isError, isSuccess } = useMutation({
    mutationKey: ["readout-integration"],
    mutationFn: getReadoutIntegration,
  });

  const handleReadoutIntegration = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "readout-integration",
        title: "Считывание показаний",
        message: "Пожалуйста, подождите...",
      },
    });

    {
      /* TODO: Переделать на более универсальный вариант */
      /* TODO: meterType надо переделывать */
    }

    try {
      await mutateAsync({
        page: 0,
        dateFrom: dateFrom as string,
        dateTo: dateTo as string,
        timeType: period,
        meterIds: selectedMeterIds,
        meterType: "uspdMeter", //Надо убрать
        parameterValue: param ?? "ALL",
      });
      showSuccessNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Считывание показаний",
          message: "Показания успешно считаны",
        },
      });

      push(
        `/readout/${meterType}/detail?selectedMeter=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&activeSelectedMeterId=${
          selectedMeterIds[0]
        }`
      );
    } catch (error) {
      showErrorNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Ошибка считывания показаний",
          message:
            error instanceof Error
              ? error.message
              : "Произошла ошибка при считывании показаний",
        },
      });
    }
  };

  const {
    mutate: getMeterIdsTokenMutate,
    isPending: isGetMeterIdsTokenPending,
  } = useMutation({
    mutationKey: ["get-meter-ids-token"],
    mutationFn: getMeterIdsToken,
    onSuccess: ({ token }) => {
      showSuccessNotification({
        updateId: "get-meter-ids-token",
        notificationProps: {
          title: "Считывание показаний",
        },
      });

      push(
        `/readout/${meterType}/detail?token=${token}&selectedMeter=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&isSelectAll=true`
      );
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "get-meter-ids-token",
        notificationProps: {
          title: "Ошибка считывания показаний",
          message: error.message,
        },
      });
    },
  });

  console.log(selectedMeterIds);

  const handleGetMeterIdsToken = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "get-meter-ids-token",
        title: "Считывание показаний",
        message: "Пожалуйста, подождите...",
      },
    });
    await getMeterIdsTokenMutate({
      meterIds: selectedMeterIds,
    });
  };

  return (
    <Box pos="relative">
      <LoadingOverlay
        visible={isPending}
        zIndex={10}
        overlayProps={{ radius: "sm", blur: 2 }}
      />

      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Считывание показаний" />
          <Group>
            <Button
              // component={Link}
              // passHref
              // href={`/readout/${meterType}/detail?selectedMeter=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&activeSelectedMeterId=${
              //   querySelectedRecords.split(",")[0]
              // }&selectedMeters=${querySelectedRecords.split(",")}`}
              disabled={
                !selectedMeterIds ||
                isGetMeterIdsTokenPending ||
                selectedMeterIds.length === 0
              }
              leftSection={<IconArrowMoveRightFilled size={ICON_SIZE} />}
              onClick={handleGetMeterIdsToken}
            >
              Показать
            </Button>
            <Button
              disabled={
                !selectedMeterIds || isPending || selectedMeterIds.length === 0
              }
              leftSection={<IconSettingsAutomation size={ICON_SIZE} />}
              onClick={handleReadoutIntegration}
            >
              Считать показания
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>
      <MeterTypeTabs path="readout" />
      <Grid columns={13}>
        <Grid.Col span={4}>
          <ReadoutLeftSection />
        </Grid.Col>
        <Grid.Col span={9}>
          <ReadoutRightSection />
        </Grid.Col>
      </Grid>
    </Box>
  );
};
