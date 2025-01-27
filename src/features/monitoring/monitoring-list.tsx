"use client";
import { formatDateWithTime, TReactFC } from "@/shared";
import { useQueryState } from "nuqs";
import { Group, Grid, Text, Box } from "@mantine/core";
import { MonitoringTable } from "./ui/monitoring-table";

export const MonitoringList: TReactFC = () => {
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );
  const [dateFrom] = useQueryState("dateFrom", {
    defaultValue: previousMonthDate.toISOString(),
  });
  const [dateTo] = useQueryState("dateTo", {
    defaultValue: new Date().toISOString(),
  });
  return (
    <>
      <Box mb="md">
        Данные с {formatDateWithTime(dateFrom as string)} по{" "}
        {formatDateWithTime(dateTo as string)}
      </Box>
      <Grid mb={"md"} columns={24}>
        <Grid.Col span={"content"}>
          <Group gap={5}>
            <Box
              style={{
                borderRadius: "5px",
              }}
              w={20}
              h={20}
              bg={"var(--mantine-color-green-7)"}
            />
            <Text> 60–100% успешно опрошенных данных</Text>
          </Group>
        </Grid.Col>

        <Grid.Col span={"content"}>
          <Group gap={5}>
            <Box
              style={{
                borderRadius: "5px",
              }}
              w={20}
              h={20}
              bg={"var(--mantine-color-red-7)"}
            />
            <Text> Нет данных</Text>{" "}
          </Group>
        </Grid.Col>
      </Grid>
      <MonitoringTable />
    </>
  );
};
