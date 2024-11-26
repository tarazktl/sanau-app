import { TReactFC, useCreateQueryParam, useQueryParam } from "@/shared";
import {
  DatePeriodType,
  ElectricParamType,
  GasParamType,
  OptionParamType,
  SelectOption,
  WarmParamType,
  WaterParamType,
} from "../types/filter-types";
import { useSearchParams } from "next/navigation";
import { Select } from "@mantine/core";
import { useQueryState } from "nuqs";

interface SelectFilterProps {
  label?: string;
  queryKey: string;
  selectData: SelectOption<
    | OptionParamType<
        WarmParamType | ElectricParamType | WaterParamType | GasParamType
      >
    | DatePeriodType
  >[];
  defaultValue: string;
}

export const SelectFilter: TReactFC<SelectFilterProps> = ({
  label,
  queryKey,
  selectData,
  defaultValue,
}) => {
  const [param, setChartSegmentValue] = useQueryState(queryKey, {
    defaultValue: defaultValue,
  });

  return (
    <Select
      variant="filled"
      data={selectData}
      value={param}
      onChange={(value) => value && setChartSegmentValue(value)}
      placeholder={label}
    />
  );
};
