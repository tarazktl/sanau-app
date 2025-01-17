"use client";

import { TReactFC } from "@/shared";
import { Paper } from "@mantine/core";
import { ClientTable } from "./ui/client-table";

export const Client: TReactFC = () => {
  return (
    <Paper
      p="md"
      h={"calc(100vh - 130px)"}
      style={{
        overflow: "hidden",
      }}
    >
      <ClientTable />
    </Paper>
  );
};
