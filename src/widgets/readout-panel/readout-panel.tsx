"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getReadoutIntegration } from "@/entities/readout/api";
import { paramSelectData } from "@/entities/readout/lib";
import { periodSelectData } from "@/entities/readout/lib/period-select-options";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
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

  const [querySelectedRecords] = useQueryState(SELECTED_METERS, {
    defaultValue: "",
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
        meterIds: querySelectedRecords.split(","),
        meterType: "uspdMeter", //Надо убрать
        parameterValue: "ALL",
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
          querySelectedRecords.split(",")[0]
        }&selectedMeters=${querySelectedRecords.split(",")}`
      );
    } catch (error) {
      showErrorNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Ошибка считывания показаний",
          message: "Произошла ошибка при считывании показаний",
        },
      });
    }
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
              component={Link}
              passHref
              href={`/readout/${meterType}/detail?selectedMeter=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&activeSelectedMeterId=${
                querySelectedRecords.split(",")[0]
              }&selectedMeters=${querySelectedRecords.split(",")}`}
              disabled={!querySelectedRecords || isPending}
              leftSection={<IconArrowMoveRightFilled size={ICON_SIZE} />}
            >
              Показать
            </Button>
            <Button
              disabled={!querySelectedRecords || isPending}
              leftSection={<IconSettingsAutomation size={ICON_SIZE} />}
              onClick={handleReadoutIntegration}
            >
              Считать показания
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>
      <MeterTypeTabs path="readout"/>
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

// featura - > enti x

// enti -> featura -> widget -> page(app)
