"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { HeaderTitle, MeterTypeTabs, TReactFC } from "@/shared";

export const RelayPanel: TReactFC = () => {
  const data = getRelayHistory();
  console.log(data);

  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Реле выгрузка" />
      </AdminLayoutHeaderPortal>
    </>
  );
};
