import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { Box } from "@mantine/core";
import { RelayLogsHistoryPanel } from "@/widgets/rele-logs-history-panel/rele-logs-history-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Реле нагрузки",
  };
});

const LogsRelay: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <RelayLogsHistoryPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default LogsRelay;
