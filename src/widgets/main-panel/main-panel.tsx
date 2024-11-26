import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { HeaderTitle, TReactFC } from "@/shared";
import { Title } from "@mantine/core";

export const MainPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Главная панель платформы SANAU SaaS" />
      </AdminLayoutHeaderPortal>

      <ServiceButtons />
    </>
  );
};
