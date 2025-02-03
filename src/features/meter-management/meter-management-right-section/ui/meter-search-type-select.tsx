"use client";

import { TReactFC } from "@/shared";
import { Select } from "@mantine/core";
import { useQueryState } from "nuqs";

export const MeterSearchTypeSelect: TReactFC = () => {
  const [searchType, setSearchType] = useQueryState("searchType", {
    defaultValue: "",
  });

  return (
    <Select
      value={searchType}
      onChange={(selectValue) => {
        if (!selectValue) {
          return;
        }
        setSearchType(selectValue);
      }}
      placeholder="Выберите тип поиска"
      data={[
        {
          label: "Наименование",
          value: "title",
        },
        {
          label: "IP",
          value: "ip",
        },
      ]}
    />
  );
};
