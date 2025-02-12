import { NextPage } from "next";

import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { ClientCreatePanel } from "@/widgets/client-create-panel/client-create-panel";
import { Suspense } from "react";
import { getPageMetadataResolver } from "@/shared";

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
    <Suspense fallback={<div>Loading...</div>}>
      <AdminLayoutBodyContainer withPadding>
        <ClientCreatePanel />
      </AdminLayoutBodyContainer>
    </Suspense>
  );
};

export default ClientsListPage;
