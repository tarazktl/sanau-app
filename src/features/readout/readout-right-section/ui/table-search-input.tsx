"use client";
import { TReactFC, useCreateQueryParam } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { searchTextPlaceholder } from "../lib/search-field-options";

export const TableSearchInput: TReactFC = () => {
  const param = useSearchParams();
  const searchTextQuery = param.get("searchText") ?? "";
  const searchField = param.get("searchField") ?? "serialNumber";
  const debouncedSearch = useDebouncedCallback((value: string) => {
    setQueryParam("searchText", value);
  }, 300);

  const [searchText, setSearchText] = useState<string>(searchTextQuery);

  const { setQueryParam } = useCreateQueryParam();
  return (
    <TextInput
      value={searchText}
      onChange={(e) => {
        setSearchText(e.currentTarget.value);
        debouncedSearch(e.currentTarget.value);
      }}
      variant="filled"
      placeholder={
        searchTextPlaceholder[searchField as keyof typeof searchTextPlaceholder]
      }
      width="100%"
    />
  );
};
