"use client";

import { TReactFC } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { IconSearch } from "@tabler/icons-react";
import { parseAsArrayOf, parseAsString, useQueryStates } from "nuqs";
import { useState } from "react";



export const StructureTreeSearchBar: TReactFC = () => {
  const [queryParams, setQueryParams] = useQueryStates({
    selectedStructure: parseAsString.withDefault(""),
    selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
    meterStatus: parseAsString.withDefault("ALL"),
    searchQueryText: parseAsString.withDefault(""),
  });

  const [searchTextLocal, setSearchTextLocal] = useState(queryParams.searchQueryText);
 

  const debouncedSearchText = useDebouncedCallback((text: string) => {
    setQueryParams({ searchQueryText: text });
  }, 1000);

  const onSearchQueryTextChange = (text: string) => {
    setSearchTextLocal(text);
    debouncedSearchText(text);
  };

  return (
    <TextInput
      leftSection={ <IconSearch size={16} />}
      mb="sm"
      placeholder="Поиск от 4 символов"
      value={searchTextLocal}
      onChange={(e) => onSearchQueryTextChange(e.target.value)}
      variant="filled"
    />
  );
};
