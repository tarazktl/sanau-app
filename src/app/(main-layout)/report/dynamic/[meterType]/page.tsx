import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";
import { OperatorListPanel } from "@/widgets/operator-list-panel/operator-list-panel";
import { ReportPanel } from "@/widgets/report-panel/report-panel";
import { DynamicReportPanel } from "@/widgets/dynamic-report-panel/dynamic-report.panel";

export const generateMetadata = getPageMetadataResolver(
  async ({ pageProps }) => {
    /**
     * @todo: fetch seller info title by id here
     */

    return {
      title: "Динамичные отчеты",
    };
  }
);

const OperatorListPage: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <DynamicReportPanel />
    </AdminLayoutBodyContainer>
  );
};

export default OperatorListPage;
