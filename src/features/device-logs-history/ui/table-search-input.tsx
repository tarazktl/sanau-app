"use client";

import { TReactFC, useCreateQueryParam } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { useSearchParams } from "next/navigation";

import {
  parseAsArrayOf,
  parseAsString,
  useQueryStates,
  UseQueryStatesKeysMap,
} from "nuqs";

interface FilterFields {
  from?: string;
  to?: string;
  serialNumber?: string;
  meterCommonType?: string[];
  meterSpecificType?: string[];
  serviceName?: string[];
  action?: string[];
}

export const TableSearchInput: TReactFC = () => {
  const params = useSearchParams();
  const { setQueryParam } = useCreateQueryParam();

  const [filters, setFilters] = useQueryStates({
    from: parseAsString.withDefault(""),
    to: parseAsString.withDefault(""),
    serialNumber: parseAsString.withDefault(""),
    meterCommonType: parseAsArrayOf(parseAsString).withDefault([]),
    meterSpecificType: parseAsArrayOf(parseAsString).withDefault([]),
    serviceName: parseAsArrayOf(parseAsString).withDefault([]),
    action: parseAsArrayOf(parseAsString).withDefault([]),
  } as UseQueryStatesKeysMap<FilterFields>);

  const debouncedSearch = useDebouncedCallback(
    (field: string, value: string) => {
      setQueryParam(field, value);
    },
    300
  );

  const handleChange = (field: keyof FilterFields, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    debouncedSearch(field, value);
  };

  return (
    <TextInput
      placeholder="Поиск"
      value={filters.serialNumber}
      onChange={(e) => handleChange("serialNumber", e.currentTarget.value)}
    />
  );
};
