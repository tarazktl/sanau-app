"use client";

import { TReactFC } from "@/shared";
import { Grid, Menu, TextInput ,ActionIcon} from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { IconBolt, IconFilter, IconSearch, IconUser, IconUserBolt } from "@tabler/icons-react";
import { parseAsArrayOf, parseAsString, useQueryStates } from "nuqs";
import { useState } from "react";


export const StructureTreeSearchBar: TReactFC = () => {
  const [queryParams, setQueryParams] = useQueryStates({
    selectedStructure: parseAsString.withDefault(""),
    selectedStructures: parseAsArrayOf(parseAsString).withDefault([]),
    meterStatus: parseAsString.withDefault("ALL"),
    searchQueryText: parseAsString.withDefault(""),
    searchQueryField: parseAsString.withDefault("title"),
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
    <Grid>

      <Grid.Col span="auto" style={{paddingRight: 2}}>
        <TextInput
          leftSection={ <IconSearch size={16} />}
          mb="sm"
          placeholder="Поиск от 4 символов"
          value={searchTextLocal}
          onChange={(e) => onSearchQueryTextChange(e.target.value)}
          variant="filled"
        />
      </Grid.Col>
      <Grid.Col span="content" style={{paddingLeft: 2}}>

        <Menu
          withArrow
          position={'bottom-end'}
          shadow="md"
          // width={200}
        >
          <Menu.Target> 
            <ActionIcon size="lg" radius={2} color="gray" variant="light"> <IconFilter size={16} /> </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item leftSection={<IconBolt size={14} />} onClick={()=>{
              setQueryParams({
                searchQueryField: 'title'
              })
            }}>Наименование</Menu.Item>
            <Menu.Item leftSection={<IconUserBolt size={14} />} onClick={()=>{
              setQueryParams({
                searchQueryField: 'personalAccountNumber'
              })
            }}>Лицевой счет</Menu.Item>
            <Menu.Item leftSection={<IconUser size={14} />} onClick={()=>{
              setQueryParams({
                searchQueryField: 'fio'
              })
            }}>ФИО контрагента</Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Grid.Col>
    </Grid>
  );
};
