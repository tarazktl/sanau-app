import { getReleInfoById } from "@/entities/rele/api/rele-api";
import { TElectricDeviceType, TReactFC, useQueryParam } from "@/shared";
import { Switch } from "@mantine/core";
import { useMutation, useQuery } from "@tanstack/react-query";

export const ReleSwitch: TReactFC = () => {
  const activeMeterId = useQueryParam("activeSelectedMeter") ?? "";
  const activeMeterDeviceType = useQueryParam(
    "activeMeterDeviceType"
  ) as TElectricDeviceType;

  const { data } = useQuery({
    queryKey: ["rele-switch"],
    queryFn: () => getReleInfoById(activeMeterId, activeMeterDeviceType),
    enabled: !!activeMeterId || !!activeMeterDeviceType,
  });

  const showRelaySwitch =
    activeMeterDeviceType === "alpha-meter" ||
    activeMeterDeviceType === "gprs" ||
    activeMeterDeviceType === "uspd" ||
    activeMeterDeviceType === "lorawan";

  if (!showRelaySwitch) return <></>;

  return <Switch label="Реле" checked={data?.relay} />;
};
