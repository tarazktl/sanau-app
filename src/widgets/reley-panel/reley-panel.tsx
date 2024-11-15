"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getReleyHistory } from "@/entities/reley-history/api/reley-history-api";
import { HeaderTitle, MeterTypeTabs, TReactFC } from "@/shared";

export const ReleyPanel: TReactFC = () => {
  const data = getReleyHistory();
  console.log(data);

  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Реле выгрузка" />
      </AdminLayoutHeaderPortal>
    </>
  );
};
