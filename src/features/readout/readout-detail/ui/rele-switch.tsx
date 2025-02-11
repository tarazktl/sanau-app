import { getMeterInfoByMeterIds } from "@/entities/readout/api";
import { getReleInfoById } from "@/entities/rele/api/rele-api";
import {
  ACIVE_METER_DEVICE_TYPE,
  ACTIVE_SELECTED_METER_ID,
  IS_SELECTED_ALL,
  TElectricDeviceType,
  TReactFC,
  useQueryParam,
} from "@/shared";
import { Box, Group, Loader, Switch, Text } from "@mantine/core";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useQueryState, parseAsBoolean } from "nuqs";
import { useMemo } from "react";

export const ReleSwitch: TReactFC = () => {
  const activeSelectedMeterId = useQueryParam(ACTIVE_SELECTED_METER_ID) ?? "";
  const activeMeterDeviceType = useQueryParam(
    ACIVE_METER_DEVICE_TYPE
  ) as TElectricDeviceType;

  console.log(activeMeterDeviceType);
  console.log(activeSelectedMeterId);

  const [isSelectAll] = useQueryState(
    IS_SELECTED_ALL,
    parseAsBoolean.withDefault(false)
  );

  const { data } = useQuery({
    queryKey: ["rele-switch", activeSelectedMeterId],
    queryFn: () =>
      getReleInfoById(
        activeSelectedMeterId,
        activeMeterDeviceType === "uspdMeter" ? "uspd" : activeMeterDeviceType
      ),
    enabled: !!activeSelectedMeterId || !!activeMeterDeviceType,
  });

  const { data: metersInfo, isLoading } = useQuery({
    queryKey: ["meters-info-by-id", activeSelectedMeterId],
    queryFn: () => getMeterInfoByMeterIds(activeSelectedMeterId as string),
    enabled: !!activeSelectedMeterId,
  });

  const showRelaySwitch = useMemo(() => {
    const activeMeterInfo = metersInfo?.find(
      (meter) => meter.id === activeSelectedMeterId
    );

    if (!activeMeterInfo) return false;

    return (
      activeMeterInfo.type === "alpha-meter" ||
      activeMeterInfo.type === "gprs" ||
      activeMeterInfo.type === "uspdMeter" ||
      activeMeterInfo.type === "lorawan"
    );
  }, [activeSelectedMeterId, metersInfo]);

  if (isLoading)
    return (
      <Group justify="space-between">
        <Text fz={13}>Состояние реле:</Text>
        <Loader size="xs" />{" "}
      </Group>
    );

  if (!showRelaySwitch) return <></>;

  return (
    <Group justify="space-between">
      <Text fz={13}>Состояние реле:</Text>
      <Switch color="green" disabled={isSelectAll} checked={data?.relay} />
    </Group>
  );
};
