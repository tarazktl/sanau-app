import { getDevices } from "@/entities/configuration/api/configuration-api";
import { TReactFC } from "@/shared";
import { Loader, Select } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";

export const DeviceTypeSelect: TReactFC = () => {
  const { meterType } = useParams();

  console.log("params", meterType);

  const [deviceType, setDeviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["device-type-select", meterType],
    queryFn: () => getDevices(meterType as string),
    enabled: !!meterType,
  });

  return (
    <Select
      data={data?.map((device) => ({
        value: device.id,
        label: device.description,
      }))}
      leftSection={isLoading ? <Loader size="xs" /> : undefined}
      placeholder="Выберите тип устройства"
      //label="Тип устройства"
      value={deviceType}
      onChange={(value) => value && setDeviceType(value)}
    />
  );
};
