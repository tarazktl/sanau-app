"use client";

import { TReactFC } from "@/shared";
import { Paper } from "@mantine/core";
import { ReleLogsHistoryTable } from "./ui/rele-logs-history-table";

export const RelayLogsHistory: TReactFC = () => {
  return (
    <Paper
      p="md"
      h={"calc(100vh - 160px)"}
      style={{
        overflow: "hidden",
      }}
    >
      <ReleLogsHistoryTable />
    </Paper>
  );
};
