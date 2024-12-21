import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { MeterCountList } from "@/features/main/meter-count/meter-count-list";
import { ServiceButtons } from "@/features/main/service-buttons/service-buttons.ui";
import { UserCountList } from "@/features/main/user-count/user-count-list";
import { HeaderTitle, TReactFC } from "@/shared";
import { Box, Space, Title } from "@mantine/core";

export const MainPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Главная панель платформы SANAU SaaS" />
      </AdminLayoutHeaderPortal>

      <Box
        pb="xs"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1,
          backgroundColor: "#e9eef3",
        }}
      >
        <ServiceButtons />
      </Box>

      <MeterCountList />
      <Space h="sm" />
      <UserCountList />
    </>
  );
};
