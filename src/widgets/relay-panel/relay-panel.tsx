"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { Relay } from "@/features/relay/relay.ui";
import { HeaderTitle, MeterTypeTabs, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const RelayPanel: TReactFC = () => {
  // const data = getRelayHistory();
  // console.log(data);

  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Реле выгрузка" />
      </AdminLayoutHeaderPortal>
      <Relay />
    </>
  );
};
