import { IMeterInfo } from "@/entities/meter-structure/types/structureType";
import { getMeterInfoByMeterIds } from "@/entities/readout/api";
import { IReadoutMeter } from "@/entities/readout/types";
import {
  ACTIVE_SELECTED_METER_ID,
  DEVICE_TYPE,
  IS_SELECTED_ALL,
  SELECTED_METERS,
  TReactFC,
  useCreateQueryParam,
} from "@/shared";
import {
  Combobox,
  Group,
  Input,
  InputBase,
  ScrollArea,
  ScrollAreaAutosize,
  Select,
  Text,
  useCombobox,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { parseAsBoolean, useQueryState } from "nuqs";
import { useEffect, useMemo, useState } from "react";

interface MeterSelectProps {
  meterIds: {
    meterId: string;
    title: string;
  }[];
  defaultValue: string;
  disabled: boolean;
}

export const MeterSelect: TReactFC<MeterSelectProps> = ({
  meterIds,
  defaultValue,
  disabled,
}) => {
  const [value, setValue] = useState("");

  console.log("meterIds = ", meterIds);

  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  const [activeSelectedMeterId, setActiveSelectedMeterId] = useQueryState(
    ACTIVE_SELECTED_METER_ID,
    {
      defaultValue: "",
    }
  );
  const [deviceType] = useQueryState(DEVICE_TYPE, {
    defaultValue: "",
  });
  const [isSelectAll] = useQueryState(
    IS_SELECTED_ALL,
    parseAsBoolean.withDefault(false)
  );

  console.log("deviceType = ", deviceType);

  // const [selectedMeters] = useQueryState(SELECTED_METERS, {
  //   defaultValue: "",
  // });

  // const { data: metersInfo, isLoading } = useQuery({
  //   queryKey: ["meters-info", selectedMeters],
  //   queryFn: () => getMeterInfoByMeterIds(selectedMeters as string),
  //   enabled: !!selectedMeters,
  // });

  // const activeMeterInfo = useMemo(() => {
  //   return metersInfo?.find((meter) => meter.id === activeSelectedMeterId);
  // }, [activeSelectedMeterId, metersInfo]);

  // const [activeMeterDeviceType, setActiveSelectedMeterIdDeviceType] =
  //   useQueryState("activeMeterDeviceType", {
  //     defaultValue: activeMeterInfo?.type ?? "",
  //   });

  // useEffect(() => {
  //   setActiveSelectedMeterIdDeviceType(activeMeterInfo?.type ?? "");
  // }, [activeMeterInfo?.type]);

  return (
    // <Combobox
    //   disabled={isSelectAll}
    //   store={combobox}
    //   onOptionSubmit={(val, opt) => {
    //     //@ts-ignore
    //     const activeMeterId = opt.children?.props["aria-label"];

    //     const meterInfo = metersInfo?.find(
    //       (meter) => meter.id === activeSelectedMeterId
    //     );

    //     setActiveSelectedMeterIdDeviceType(meterInfo?.type ?? "");

    //     setActiveSelectedMeterId(val);
    //     combobox.closeDropdown();
    //   }}
    // >
    //   <Combobox.Target>
    //     <InputBase
    //       disabled={isSelectAll}
    //       component="button"
    //       type="button"
    //       pointer
    //       rightSection={<Combobox.Chevron />}
    //       rightSectionPointerEvents="none"
    //       value={value}
    //       onChange={(event) => {
    //         setValue(event.currentTarget.value);
    //         combobox.openDropdown();
    //       }}
    //       onClick={() => combobox.openDropdown()}
    //       onFocus={() => combobox.closeDropdown()}
    //       onBlur={() => combobox.closeDropdown()}
    //     >
    //       {activeMeterInfo?.serialNumber ?? activeMeterInfo?.title}
    //     </InputBase>
    //   </Combobox.Target>

    //   <Combobox.Dropdown>
    //     <Combobox.Options>
    //       <ScrollAreaAutosize type="scroll" mah={250}>
    //         {meterInfoGroupBuTypeToArrayDynamic &&
    //           Object.keys(meterInfoGroupBuTypeToArrayDynamic).map((type) => (
    //             <Combobox.Group key={type} label={`Тип прибора - (${type})`}>
    //               {meterInfoGroupBuTypeToArrayDynamic[type].map((meter) => (
    //                 <Combobox.Option
    //                   selected={meter.id === activeSelectedMeterId}
    //                   value={meter.id}
    //                   key={meter.id}
    //                 >
    //                   <Group gap="4" key={meter.id} aria-label={`${meter.id}`}>
    //                     <Text size="xs">
    //                       {meter.serialNumber ?? meter.title}
    //                     </Text>
    //                   </Group>
    //                 </Combobox.Option>
    //               ))}
    //             </Combobox.Group>
    //           ))}
    //       </ScrollAreaAutosize>
    //     </Combobox.Options>
    //   </Combobox.Dropdown>
    // </Combobox>
    <Select
      label="Счетчики"
      placeholder="Выберите счетчик"
      data={meterIds.map((meter) => ({
        value: meter.meterId,
        label: meter.title,
      }))}
      disabled={disabled}
      value={!isSelectAll ? activeSelectedMeterId ?? defaultValue : undefined}
      onChange={(val) => setActiveSelectedMeterId(val)}
    />
  );
};
