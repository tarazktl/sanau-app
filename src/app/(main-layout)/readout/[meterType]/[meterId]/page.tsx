import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";
import { ReadoutPanel } from "@/widgets/readout-panel";
import { Suspense } from "react";
import { ReadoutDetailPanel } from "@/widgets/readout-detail-panel";

export const generateMetadata = getPageMetadataResolver(async({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */

  return {
    title: "Считывание показаний",
  };
});

const ReadoutMeterDetail: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <ReadoutDetailPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default ReadoutMeterDetail;
