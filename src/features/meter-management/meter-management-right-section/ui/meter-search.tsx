"use client";

import { ICON_SIZE, TReactFC } from "@/shared";
import { TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { useQueryState } from "nuqs";
import { ChangeEvent } from "react";

export const MeterSearch: TReactFC = () => {
  const [searchValue, setSearchValue] = useQueryState("searchValue", {
    defaultValue: "",
  });

  const [deviceType, setDeviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target?.value);
  };

  return (
    <TextInput
      placeholder="Поиск"
      leftSection={<IconSearch size={ICON_SIZE} />}
      value={searchValue}
      disabled={!deviceType}
      onChange={onChange}
    />
  );
};
