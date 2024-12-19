"use client";
import { TReactFC } from "@/shared";
import { TextInput } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";

interface TableSearchInputProps {
  fullName: string;
  onFullNameChange: (value: string) => void;
}

export const TableSearchInput: TReactFC<TableSearchInputProps> = ({
  fullName,
  onFullNameChange,
}) => {
  const debouncedChange = useDebouncedCallback((value: string) => {
    onFullNameChange(value);
  }, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedChange(e.currentTarget.value);
  };

  return (
    <>
      <TextInput placeholder="Поиск" value={fullName} onChange={handleChange} />
    </>
  );
};
