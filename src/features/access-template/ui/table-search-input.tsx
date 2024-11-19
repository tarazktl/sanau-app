"use client";
import { TReactFC, useCreateQueryParam } from "@/shared";
import { ACCESS_TEMPLATE_QUERY_PARAMS } from "@/shared/constants/url-query/access-template";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { useSearchParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useState } from "react";

export const TableSearchInput: TReactFC = () => {
  const [searchTextQuery] = useQueryState(
    ACCESS_TEMPLATE_QUERY_PARAMS.SEARCH_TEXT,
    {
      defaultValue: "",
    }
  );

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
      placeholder="Название шаблона"
      width="100%"
    />
  );
};
