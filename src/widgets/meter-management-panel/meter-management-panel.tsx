import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { HeaderTitle } from "@/shared";
import { Box, Title } from "@mantine/core";

export const MeterManagementPanel: React.FC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Конфигурация системы" />
      </AdminLayoutHeaderPortal>
    </>
  );
};
