"use client";
import { NextPage } from "next";

import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { ClientCreatePanel } from "@/widgets/client-create-panel/client-create-panel";
import { Suspense } from "react";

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
      <Suspense fallback={<div>Loading...</div>}>
        <ClientCreatePanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default ClientsListPage;
