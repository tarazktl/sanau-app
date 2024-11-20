import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { Box } from "@mantine/core";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Реле нагрузки",
  };
});

const Logs: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>Реле нагрузки</Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default Logs;
