import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";

import { MonitoringPanel } from "@/widgets/monitoring-panel";
import { Box } from "@mantine/core";
import { Suspense } from "react";

export const generateMetadata = getPageMetadataResolver(async({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */

  return {
    title: "Мониторинг показаний",
  };
});

const MonitoringMeterDetail: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <MonitoringPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default MonitoringMeterDetail;
