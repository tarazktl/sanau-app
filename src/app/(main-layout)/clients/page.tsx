import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */

  return {
    title: "Клиенты",
  };
});

const ClientsListPage: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <MainPanel />
    </AdminLayoutBodyContainer>
  );
};

export default ClientsListPage;
