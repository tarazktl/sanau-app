import { getMeterInfoByMeterIds } from "@/entities/readout/api";
import { getReleInfoById } from "@/entities/rele/api/rele-api";
import { TElectricDeviceType, TReactFC, useQueryParam } from "@/shared";
import { Box, Group, Loader, Switch, Text } from "@mantine/core";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useQueryState, parseAsBoolean } from "nuqs";
import { useMemo } from "react";

export const ReleSwitch: TReactFC = () => {
  const activeMeterId = useQueryParam("activeSelectedMeter") ?? "";
  const activeMeterDeviceType = useQueryParam(
    "activeMeterDeviceType"
  ) as TElectricDeviceType;

  const [isSelectAll, setIsSelectAll] = useQueryState(
    "isSelectAll",
    parseAsBoolean.withDefault(false)
  );

  const { data } = useQuery({
    queryKey: ["rele-switch"],
    queryFn: () =>
      getReleInfoById(
        activeMeterId,
        activeMeterDeviceType === "uspdMeter" ? "uspd" : activeMeterDeviceType
      ),
    enabled: !!activeMeterId || !!activeMeterDeviceType,
  });

  const { data: metersInfo, isLoading } = useQuery({
    queryKey: ["meters-info-by-id", activeMeterId],
    queryFn: () => getMeterInfoByMeterIds(activeMeterId as string),
    enabled: !!activeMeterId,
  });

  const showRelaySwitch = useMemo(() => {
    const activeMeterInfo = metersInfo?.find(
      (meter) => meter.id === activeMeterId
    );

    if (!activeMeterInfo) return false;

    return (
      activeMeterInfo.type === "alpha-meter" ||
      activeMeterInfo.type === "gprs" ||
      activeMeterInfo.type === "uspdMeter" ||
      activeMeterInfo.type === "lorawan"
    );
  }, [activeMeterId, metersInfo]);

  if (isLoading)
    return (
      <Box w={82}>
        <Loader size="xs" />{" "}
      </Box>
    );

  if (!showRelaySwitch) return <></>;

  return (
    <Group justify="space-between">
      <Text fz={13}>Состояние реле:</Text>
      <Switch color="green" disabled={isSelectAll} checked={data?.relay} />
    </Group>
  );
};
