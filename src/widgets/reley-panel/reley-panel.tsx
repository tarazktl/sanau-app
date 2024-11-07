"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { HeaderTitle, MeterTypeTabs, TReactFC } from "@/shared";

export const ReleyPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Реле выгрузка" />
      </AdminLayoutHeaderPortal>
    </>
  );
};
