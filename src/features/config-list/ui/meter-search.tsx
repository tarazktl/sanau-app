import { TReactFC } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback, useDebouncedValue } from "@mantine/hooks";
import { IconSearch } from "@tabler/icons-react";
import { useQueryState } from "nuqs";
import { useState } from "react";

export const MeterSearch: TReactFC = () => {
  const [searchText, setSearchText] = useQueryState("searchText", {
    defaultValue: "",
  });

  const [localSearchText, setLocalSearchText] = useState("");

  const debouncedChange = useDebouncedCallback((value: string) => {
    setSearchText(value);
  }, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedChange(e.currentTarget.value);
    setLocalSearchText(e.currentTarget.value);
  };

  return (
    <TextInput
      placeholder="Поиск по названию"
      value={localSearchText}
      onChange={handleChange}
      leftSection={<IconSearch size={18} />}
    />
  );
};
