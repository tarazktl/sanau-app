"use client";
import {
  ICON_SIZE,
  OptionsMenuButton,
  TReactFC,
  useCreateQueryParam,
} from "@/shared";
import { ActionIcon, Menu, Text, TextInput } from "@mantine/core";
import { IconFilter } from "@tabler/icons-react";
import { searchFields } from "../lib/search-field-options";

export const TableSearchFilter: TReactFC = () => {
  const { setQueryParam } = useCreateQueryParam();

  return (
    <OptionsMenuButton
      variant="light"
      buttonSize="lg"
      icon={<IconFilter size={ICON_SIZE} />}
      menuItems={
        <>
          <Menu.Label>
            <Text size="sm">Поле поиска</Text>
          </Menu.Label>
          {searchFields.map((field) => (
            <Menu.Item
              key={field.value}
              onClick={() => setQueryParam("searchField", field.value)}
            >
              <Text size="xs">{field.label}</Text>
            </Menu.Item>
          ))}
        </>
      }
    />
  );
};
