"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import {
  getMeterInfo,
  getMeterInfoByMeterIds,
  getReadout,
} from "@/entities/readout/api";
import {
  IElectricReadout,
  IGasReadout,
  IWarmReadout,
  IWaterReadout,
} from "@/entities/readout/types";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { MeterSelect } from "@/features/readout/readout-detail/ui";
import { BarChart } from "@/features/readout/readout-detail/ui/bar-chart";
import { Chart } from "@/features/readout/readout-detail/ui/chart";
import { ChartChangeSegment } from "@/features/readout/readout-detail/ui/chart-change-segment";
import { ChartFilterButtons } from "@/features/readout/readout-detail/ui/chart-filter-buttons";
import { SanauLineChart } from "@/features/readout/readout-detail/ui/line-chart";
import { ReadoutDetailTable } from "@/features/readout/readout-detail/ui/readout-detail-table";
import { ReleSwitch } from "@/features/readout/readout-detail/ui/rele-switch";
import { ReadoutLeftSection } from "@/features/readout/readout-left-section/readout-left-section.ui";
import { ReadoutRightSection } from "@/features/readout/readout-right-section/readout-right-section";
import { ReadoutFilterList } from "@/features/readout/readout-right-section/ui/filter-list";
import {
  HeaderTitle,
  ICON_SIZE,
  MeterTypeTabs,
  TElectricDeviceType,
  TMeterType,
  TReactFC,
  useQueryParam,
} from "@/shared";
import {
  Button,
  Center,
  Grid,
  Group,
  Loader,
  Paper,
  Title,
} from "@mantine/core";
import {
  IconArrowMoveRightFilled,
  IconSettingsAutomation,
  IconZoomScan,
} from "@tabler/icons-react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { parseAsInteger, useQueryState } from "nuqs";

export const ReadoutDetailPanel: TReactFC = () => {
  const { meterType } = useParams();

  const selectedMeters = useQueryParam("selectedMeters");
  const activeSelectedMeter = useQueryParam("activeSelectedMeter");
  const dateFrom = useQueryParam("dateFrom");
  const dateTo = useQueryParam("dateTo");
  const period = useQueryParam("period") ?? "ALL";

  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(0));

  const { data: metersInfo } = useQuery({
    queryKey: ["meters-info", activeSelectedMeter],
    queryFn: () => getMeterInfoByMeterIds(activeSelectedMeter as string),
    enabled: !!selectedMeters,
  });

  const getInfiniteReadout = ({ pageParam }: { pageParam: number }) => {
    return getReadout({
      meterIds: (activeSelectedMeter as string).split(","),
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      meterType: meterType as TMeterType,
      page: pageParam,
      parameterValue: "ALL",
      timeType: period,
      deviceTypes:
        metersInfo
          ?.map((meter) => {
            if (meter.type === "uspd") {
              return "uspdMeter";
            }
            if (meter.type === "gprs") {
              return "gprsMeter";
            }
            if (meter.type === "networkServer") {
              return "networkServerMeter";
            }
            return meter.type;
          })
          .join(",") ?? "",
    });
  };

  const {
    data: readoutData,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["readout-data", activeSelectedMeter, dateFrom, dateTo, period],
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      return allPages.length * 1;
    },
    queryFn: getInfiniteReadout,
    enabled: !!activeSelectedMeter && metersInfo !== undefined,
  });

  const infiniteReadoutData = readoutData?.pages.reduce<
    (IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout)[]
  >((acc, page) => {
    if (!page.data) {
      return acc;
    }

    return acc.concat(page.data);
  }, []);

  const totalElements = readoutData?.pages[0]?.elementsSize ?? 0;

  console.log("infiniteReadoutData = ", infiniteReadoutData);

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Считывание показаний" />
          <Group>
            <Button leftSection={<IconArrowMoveRightFilled size={ICON_SIZE} />}>
              Показать
            </Button>
            <Button leftSection={<IconSettingsAutomation size={ICON_SIZE} />}>
              Считать показания
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>
      <Paper p="md" mb="md">
        <Grid>
          <Grid.Col span="auto">
            <MeterSelect />
          </Grid.Col>

          <Grid.Col
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
            span="content"
          >
            <ReleSwitch />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p="md" mb="md">
        <ReadoutFilterList />
      </Paper>
      <Chart readoutData={infiniteReadoutData as any} isLoading={isLoading} />
      <Paper p="md">
        <ReadoutDetailTable
          fetchNextPage={fetchNextPage}
          totalElements={totalElements}
          isLoading={isLoading || isFetchingNextPage}
          readoutData={infiniteReadoutData ?? []}
        />
      </Paper>
    </>
  );
};
