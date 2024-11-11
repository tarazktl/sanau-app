import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";

import { MonitoringPanel } from "@/widgets/monitoring-panel";
import { Suspense } from "react";
import { Box } from "@mantine/core";

export const generateMetadata = getPageMetadataResolver(async({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */

  return {
    title: "Мониторинг показаний",
  };
});

const MonitoringMeter: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <MonitoringPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default MonitoringMeter;
