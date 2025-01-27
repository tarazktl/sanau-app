import { getDeviceTypes } from "@/entities/meter-management/api/meter-management-api";
import { TReactFC } from "@/shared";
import { Loader, Select } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";

export const DeviceSelect: TReactFC = () => {
  const { meterType } = useParams();

  const [deviceType, setDeviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["monitoring"],
    queryFn: () => getDeviceTypes(meterType as string),
  });

  return (
    <Select
      placeholder="Выберите устройство"
      data={data?.map((device) => ({
        value: device.id,
        label: device.title,
      }))}
      leftSection={isLoading ? <Loader size="xs" /> : undefined}
      value={deviceType}
      onChange={(value) => value && setDeviceType(value)}
    />
  );
};
