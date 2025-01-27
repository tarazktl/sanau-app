import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";

import { MonitoringPanel } from "@/widgets/monitoring-panel";
import { Box } from "@mantine/core";
import { Suspense } from "react";
import { MonitoringDetailPanel } from "@/widgets/monitoring-detail-panel";

export const generateMetadata = getPageMetadataResolver(
  async ({ pageProps }) => {
    /**
     * @todo: fetch seller info title by id here
     */

    return {
      title: "Мониторинг показаний",
    };
  }
);

const MonitoringMeterDetail: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <MonitoringDetailPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default MonitoringMeterDetail;
