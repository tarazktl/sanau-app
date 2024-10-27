import { TReactFC } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedValue, useInputState } from "@mantine/hooks";

export const StructureTreeSearchBar: TReactFC = () => {
  const [searchValue, setSearchValue] = useInputState("");
  const debouncedSearchValue = useDebouncedValue(searchValue, 300);

  return (
    <TextInput
      mb="sm"
      placeholder="Поиск"
      value={searchValue}
      onChange={setSearchValue}
      rightSection={null}
      variant="filled"
    />
  );
};
