import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { ClientCreatePanel } from "@/widgets/client-create-panel/client-create-panel";
import { ClientCreateForm } from "@/widgets/client-create-panel/client-create-form";
import { Grid, Paper } from "@mantine/core";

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
      <ClientCreatePanel />
    </AdminLayoutBodyContainer>
  );
};

export default ClientsListPage;
