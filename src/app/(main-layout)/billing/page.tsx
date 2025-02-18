import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { Box } from "@mantine/core";
import { RelayPanel } from "../../../widgets/relay-panel";
import { BillingPanel } from "@/widgets/billing-panel/billing-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Счет-фактура",
  };
});

const RelayMeter: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <BillingPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default RelayMeter;
