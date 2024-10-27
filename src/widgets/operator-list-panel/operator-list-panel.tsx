import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { HeaderTitle, TReactFC } from "@/shared";

export const OperatorListPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Операторы" />
      </AdminLayoutHeaderPortal>
    </>
  );
};
