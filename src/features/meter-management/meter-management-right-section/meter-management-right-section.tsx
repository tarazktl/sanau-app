import { getMeterTableColumns } from "@/entities/meter-management/api/device-meter-api";
import { TReactFC, useQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { MetersTable } from "./ui/meters-table";
import { MeterSearch } from "./ui/meter-search";
import { Button, Grid } from "@mantine/core";
import { MeterSearchTypeSelect } from "./ui/meter-search-type-select";
import { IconPlus } from "@tabler/icons-react";

export const MeterManagementRightSection: TReactFC = () => {
  return (
    <>
      <Grid mb="md">
        <Grid.Col span="auto">
          <MeterSearch />
        </Grid.Col>
        <Grid.Col span="content">
          <MeterSearchTypeSelect />
        </Grid.Col>
        <Grid.Col span="content">
          <Button leftSection={<IconPlus size={18} />}>Добавить ПУ</Button>
        </Grid.Col>
      </Grid>
      <MetersTable />
    </>
  );
};
