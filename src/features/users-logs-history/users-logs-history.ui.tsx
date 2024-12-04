"use client";

import { TReactFC } from "@/shared";
import { Paper } from "@mantine/core";
import { UsersLogsHistoryTable } from "./ui/users-logs-history-table";

export const UsersLogsHistory: TReactFC = () => {
  return (
    <Paper
      p="md"
      h={"calc(100vh - 160px)"}
      style={{
        overflow: "hidden",
      }}
    >
      <UsersLogsHistoryTable />
    </Paper>
  );
};
