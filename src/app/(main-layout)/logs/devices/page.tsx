import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { Box } from "@mantine/core";
import { DevicesLogsHistoryPanel } from "@/widgets/device-logs-history-panel/device-logs-history-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Логи по системе и устройствам",
  };
});

const LogsDevices: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <DevicesLogsHistoryPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default LogsDevices;
