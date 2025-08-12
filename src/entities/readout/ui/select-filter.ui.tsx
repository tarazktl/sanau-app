"use client";

import { useMemo } from "react";
import { Select } from "@mantine/core";
import { useQueryState } from "nuqs";
import type { TReactFC } from "@/shared";
import type {
  DatePeriodType,
  ElectricParamType,
  GasParamType,
  OptionParamType,
  SelectOption,
  WarmParamType,
  WaterParamType,
} from "../types/filter-types";

interface SelectFilterProps {
  label?: string;
  queryKey: string;
  selectData: SelectOption<
    | OptionParamType<WarmParamType | ElectricParamType | WaterParamType | GasParamType>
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
  const [value, setValue] = useQueryState(queryKey, { defaultValue });

  const options = useMemo(
    () => selectData.map((o) => ({ value: String(o.value), label: String(o.label ?? o.value) })),
    [selectData]
  );

  const allowed = useMemo(() => new Set(options.map((o) => o.value)), [options]);
  const optionsKey = useMemo(
    () => `${queryKey}:${options.map((o) => o.value).join("|")}`,
    [queryKey, options]
  );

  // никакой автозаписи в URL — только безопасный рендер
  const safeValue =
    value && allowed.has(value)
      ? value
      : allowed.has(defaultValue)
      ? defaultValue
      : options[0]?.value ?? undefined;

  return (
    <Select
      key={optionsKey}
      variant="filled"
      data={options}
      value={safeValue}
      onChange={(val) => {
        if (!val) return;
        if (!allowed.has(val)) return;
        setValue(val);
      }}
      placeholder={label}
      searchable
      nothingFoundMessage="Ничего не найдено"
      allowDeselect={false}
    />
  );
};
