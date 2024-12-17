"use client";
import { TReactFC, useCreateQueryParam } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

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
  const param = useSearchParams();
  const { setQueryParam } = useCreateQueryParam();

  const [filters, setFilters] = useState<FilterFields>({
    from: param.get("from") ?? "",
    to: param.get("to") ?? "",
    serialNumber: param.get("serialNumber") ?? "",
    meterCommonType: param.getAll("meterCommonType") ?? [],
    meterSpecificType: param.getAll("meterSpecificType") ?? [],
    serviceName: param.getAll("serviceName") ?? [],
    action: param.getAll("action") ?? [],
  });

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
        value={filters.serialNumber}
        onChange={(e) => handleChange("serialNumber", e.currentTarget.value)}
      />
    </>
  );
};
