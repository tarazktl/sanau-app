import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";
import { ReadoutPanel } from "@/widgets/readout-panel";
import { MeterManagementPanel } from "@/widgets/meter-management-panel/meter-management-panel";

export const generateMetadata = getPageMetadataResolver(
  async ({ pageProps }) => {
    /**
     * @todo: fetch seller info title by id here
     */

    return {
      title: "Конфигурация системы",
    };
  }
);

const MeterManagement: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <MeterManagementPanel />
    </AdminLayoutBodyContainer>
  );
};

export default MeterManagement;
