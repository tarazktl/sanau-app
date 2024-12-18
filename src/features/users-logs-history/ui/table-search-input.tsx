"use client";
import { TReactFC, useCreateQueryParam } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  parseAsArrayOf,
  parseAsString,
  useQueryStates,
  UseQueryStatesKeysMap,
} from "nuqs";
interface FilterFields {
  from?: string;
  to?: string;
  fullName?: string;
  action?: string;
  role?: string;
}

export const TableSearchInput: TReactFC = () => {
  const param = useSearchParams();
  const { setQueryParam } = useCreateQueryParam();

  const [filters, setFilters] = useQueryStates({
    from: parseAsString.withDefault(""),
    to: parseAsString.withDefault(""),
    fullName: parseAsString.withDefault(""),
    action: parseAsString.withDefault(""),
    role: parseAsString.withDefault(""),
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
    <>
      <TextInput
        placeholder="Поиск"
        value={filters.fullName}
        onChange={(e) => handleChange("fullName", e.currentTarget.value)}
      />
    </>
  );
};
