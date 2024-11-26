import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { OperatorListTable } from "@/features/operator/operator-list/operator-list-table";
import { HeaderTitle, TReactFC } from "@/shared";
import { Suspense } from "react";

export const OperatorListPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Операторы" />
      </AdminLayoutHeaderPortal>
      <Suspense fallback="Loading...">
        <OperatorListTable />
      </Suspense>
    </>
  );
};
