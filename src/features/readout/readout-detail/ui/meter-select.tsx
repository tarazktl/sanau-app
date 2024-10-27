import { IMeterInfo } from "@/entities/meter-structure/types/structureType";
import { getMeterInfoByMeterIds } from "@/entities/readout/api";
import { IReadoutMeter } from "@/entities/readout/types";
import { TReactFC, useCreateQueryParam } from "@/shared";
import {
  Combobox,
  Group,
  Input,
  InputBase,
  Select,
  Text,
  useCombobox,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { useMemo } from "react";

export const MeterSelect: TReactFC = () => {
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  const [activeSelectedMeter, setActiveSelectedMeter] = useQueryState(
    "activeSelectedMeter",
    {
      defaultValue: "",
    }
  );

  const [selectedMeters] = useQueryState("selectedMeters", {
    defaultValue: "",
  });

  const { data: metersInfo } = useQuery({
    queryKey: ["meters-info", selectedMeters],
    queryFn: () => getMeterInfoByMeterIds(selectedMeters as string),
    enabled: !!selectedMeters,
  });

  const meterInfoGroupBuTypeToArrayDynamic = metersInfo?.reduce(
    (acc, meter) => {
      if (!acc[meter.type]) {
        acc[meter.type] = [];
      }
      acc[meter.type].push(meter);

      return acc;
    },
    {} as Record<string, IReadoutMeter[]>
  );

  const activeMeterInfo = useMemo(() => {
    return metersInfo?.find((meter) => meter.id === activeSelectedMeter);
  }, [activeSelectedMeter, metersInfo]);

  const [activeMeterDeviceType, setActiveSelectedMeterDeviceType] =
    useQueryState("activeMeterDeviceType", {
      defaultValue: activeMeterInfo?.type ?? "",
    });

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={(val, opt) => {
        //@ts-ignore
        const activeMeterId = opt.children?.props["aria-label"];

        const meterInfo = metersInfo?.find(
          (meter) => meter.id === activeSelectedMeter
        );

        setActiveSelectedMeterDeviceType(meterInfo?.type ?? "");

        setActiveSelectedMeter(val);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target>
        <InputBase
          component="button"
          type="button"
          pointer
          rightSection={<Combobox.Chevron />}
          rightSectionPointerEvents="none"
          onClick={() => combobox.toggleDropdown()}
        >
          {activeMeterInfo?.serialNumber ?? activeMeterInfo?.title}
        </InputBase>
      </Combobox.Target>

      <Combobox.Dropdown>
        {meterInfoGroupBuTypeToArrayDynamic &&
          Object.keys(meterInfoGroupBuTypeToArrayDynamic).map((type) => (
            <Combobox.Group key={type} label={`Тип прибора - (${type})`}>
              {meterInfoGroupBuTypeToArrayDynamic[type].map((meter) => (
                <Combobox.Option
                  selected={meter.id === activeSelectedMeter}
                  value={meter.id}
                  key={meter.id}
                >
                  <Group gap="4" key={meter.id} aria-label={`${meter.id}`}>
                    <Text size="xs">{meter.serialNumber ?? meter.title}</Text>
                  </Group>
                </Combobox.Option>
              ))}
            </Combobox.Group>
          ))}
      </Combobox.Dropdown>
    </Combobox>
  );
};
