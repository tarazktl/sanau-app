"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import {
  getMeterInfo,
  getMeterInfoByMeterIds,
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
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { useSelectedMetersStore } from "@/features/readout/readout-detail/lib/selected-meters-store";
import { ReadoutDetail } from "@/features/readout/readout-detail/readout-detail";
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
  ACTIVE_SELECTED_METER_ID,
  DEVICE_TYPE,
  HeaderTitle,
  ICON_SIZE,
  IS_SELECTED_ALL,
  SELECTED_METER,
  SELECTED_METERS,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TElectricDeviceType,
  TMeterType,
  TReactFC,
  useQueryParam,
} from "@/shared";
import { HintPopover } from "@/shared/components/hint-popover";
import { LineChart } from "@mantine/charts";
import {
  Box,
  Button,
  Center,
  Checkbox,
  Grid,
  Group,
  Loader,
  LoadingOverlay,
  Paper,
  Stack,
  Title,
} from "@mantine/core";
import {
  IconArrowMoveRightFilled,
  IconSettingsAutomation,
  IconZoomScan,
} from "@tabler/icons-react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { parseAsBoolean, parseAsInteger, useQueryState } from "nuqs";

export const ReadoutDetailPanel: TReactFC = () => {
  const { meterType } = useParams();

  const queryClient = useQueryClient();

  const { mutateAsync, isPending, isError, isSuccess } = useMutation({
    mutationKey: ["readout-integration"],
    mutationFn: getReadoutIntegration,
    onSuccess: ({ token }) => {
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
        ],
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "readout-integration",
        notificationProps: {
          title: "Ошибка считывания показаний",
          message: error.message ?? "Не удалось считать показания",
        },
      });
    },
  });

  const {
    setSelectedMeters,
    setSelectedMeterIds,
    selectedMeters,
    selectedMeterIds,
  } = useSelectedMetersStore((state) => state);

  const activeSelectedMeterId = useQueryParam(ACTIVE_SELECTED_METER_ID);
  const selectedMeter = useQueryParam(SELECTED_METER);
  const dateFrom = useQueryParam("dateFrom");
  const dateTo = useQueryParam("dateTo");
  const token = useQueryParam("token");
  const period = useQueryParam("period") ?? "DAILY";
  const param = useQueryParam("param") ?? "ALL";

  const [isSelectAll, setIsSelectAll] = useQueryState(
    IS_SELECTED_ALL,
    parseAsBoolean.withDefault(false)
  );

  const { data: tokenData } = useQuery({
    queryKey: ["token", token],
    queryFn: () => getReadoutFilterToken({ meterIdsToken: token as string }),
    enabled: !!token,
  });

  console.log("tokenData = ", tokenData?.data);

  /* TODO: activeSelectedMeterId надо заменять на selectedMeters  */
  // const { data: metersInfo } = useQuery({
  //   queryKey: ["meter-info", activeSelectedMeterId],
  //   queryFn: () => getMeterInfoByMeterIds(selectedMeterIds),
  //   enabled: !!selectedMeters,
  // });

  const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
    defaultValue: tokenData?.data[0].deviceType ?? "",
  });

  const getInfiniteReadout = ({ pageParam }: { pageParam: number }) => {
    return getReadout({
      token: isSelectAll
        ? (tokenData?.data.find((item) => item.deviceType === deviceType)
            ?.token as string)
        : "",
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      meterType: meterType as TMeterType,
      page: pageParam,
      parameterValue: param, //по дефолту бэкка осылай жибермеиз
      timeType: period,
      deviceType: deviceType,
      meterId: isSelectAll ? null : activeSelectedMeterId,
    });
  };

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
    ],
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      return allPages.length * 1;
    },
    queryFn: getInfiniteReadout,
    enabled: !!tokenData?.data,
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

  const handleReadoutIntegration = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "readout-integration",
        title: "Считывание показаний",
        message: "Пожалуйста, подождите...",
      },
    });
    await mutateAsync({
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      timeType: period,
      meterIds: isSelectAll
        ? selectedMeterIds
        : (activeSelectedMeterId as string).split(","),
      meterType: meterType as TMeterType,
      parameterValue: param,
    });
  };

  return (
    <Box pos="relative">
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle
            title="Считывание показаний"
            href={`/readout/${meterType}?selectedMeter=${selectedMeter}`}
          />
          <Group>
            <Button
              disabled={isPending}
              onClick={handleReadoutIntegration}
              leftSection={<IconSettingsAutomation size={ICON_SIZE} />}
            >
              Считать показания
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>

      <LoadingOverlay
        // h="100vh"
        visible={isPending}
        zIndex={10}
        overlayProps={{ radius: "sm", blur: 2 }}
      />

      {tokenData?.data && (
        <ReadoutDetail
          infiniteReadoutData={infiniteReadoutData}
          fetchNextPage={fetchNextPage}
          totalElements={totalElements}
          isLoading={isLoading}
          isFetchingNextPage={isFetchingNextPage}
          deviceTypesInfo={tokenData?.data}
        />
      )}
    </Box>
  );
};
