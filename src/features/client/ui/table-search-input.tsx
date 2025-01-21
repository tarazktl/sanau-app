"use client";
import { TReactFC } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";

interface TableSearchInputProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export const TableSearchInput: TReactFC<TableSearchInputProps> = ({
  query,
  onQueryChange,
}) => {
  const debouncedChange = useDebouncedCallback((value: string) => {
    onQueryChange(value);
  }, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedChange(e.currentTarget.value);
  };

  return (
    <>
      <TextInput
        placeholder="Фамилия, имя, отдел"
        value={query}
        onChange={handleChange}
      />
    </>
  );
};
