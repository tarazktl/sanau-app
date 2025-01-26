"use client";
import { NextPage } from "next";

import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { ClientCreatePanel } from "@/widgets/client-create-panel/client-create-panel";

// export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
//   /**
//    * @todo: fetch seller info title by id here
//    */

//   return {
//     title: "Клиенты",
//   };
// });

const ClientsListPage: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <ClientCreatePanel />
    </AdminLayoutBodyContainer>
  );
};

export default ClientsListPage;
