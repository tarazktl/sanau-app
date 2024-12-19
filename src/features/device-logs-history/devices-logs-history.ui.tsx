"use client";

import { TReactFC } from "@/shared";
import { Paper } from "@mantine/core";
import { DevicesLogsHistoryTable } from "./ui/devices-logs-history-table";

export const DevicesLogsHistory: TReactFC = () => {
  return (
    <Paper
      p="md"
      h={"calc(100vh - 130px)"}
      style={{
        overflow: "hidden",
      }}
    >
      <DevicesLogsHistoryTable />
    </Paper>
  );
};
