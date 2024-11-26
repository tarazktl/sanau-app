"use client";

import { TReactFC } from "@/shared";
import { Paper } from "@mantine/core";
import { RelayHistoryTable } from "./ui/relay-history-table";

export const Relay: TReactFC = () => {
  return (
    <Paper
      p="md"
      h={"calc(100vh - 160px)"}
      style={{
        overflow: "hidden",
      }}
    >
      <RelayHistoryTable />
    </Paper>
  );
};
