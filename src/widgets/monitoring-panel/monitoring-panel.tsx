"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import { postMonitoringToken } from "@/entities/monitoring/api/monitoring-api";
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
import { Button, Grid, Group, Title } from "@mantine/core";
import {
  IconArrowMoveRightFilled,
  IconSettingsAutomation,
} from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQueryState } from "nuqs";

export const MonitoringPanel: TReactFC = () => {
  const { meterType } = useParams();

  const { push } = useRouter();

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

  const { mutate } = useMutation({
    mutationFn: postMonitoringToken,
    onError: (error) => {
      showErrorNotification({
        updateId: "getMonitoringToken",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось получить токен",
        },
      });
    },
    onSuccess: ({ token }) => {
      showSuccessNotification({
        updateId: "getMonitoringToken",
        notificationProps: {
          title: "Успешно",
          message: "Токен получен",
        },
      });

      push(
        `/monitoring/${meterType}/detail/${token}?dateFrom=${dateFrom}&dateTo=${dateTo}`
      );
    },
  });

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

  const onGetToken = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "getMonitoringToken",
        title: "Получение токена",
      },
    });

    mutate({
      type: period as "DAILY" | "HOURLY",
      from: dateFrom as string,
      to: dateTo as string,
      meterIds: selectedMeterIds,
      meterType: meterType as string,
    });
  };

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Мониторинг показаний" />
          <Group>
            <Button
              // component={Link}
              // passHref
              onClick={onGetToken}
              //href={`/monitoring/${meterType}/detail?selectedMeter=${selectedMeterIdFromStructure}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&selectedMeters=${querySelectedRecords.split(",")}`}
              disabled={selectedMeterIds.length === 0}
              leftSection={<IconArrowMoveRightFilled size={ICON_SIZE} />}
            >
              Показать
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>

      <MeterTypeTabs path="monitoring" />
      <Grid columns={13}>
        <Grid.Col span={4}>
          <ReadoutLeftSection />
        </Grid.Col>
        <Grid.Col span={9}>
          <ReadoutRightSection />
        </Grid.Col>
      </Grid>
    </>
  );
};
