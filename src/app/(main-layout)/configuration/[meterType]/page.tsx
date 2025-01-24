import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";
import { BarChart } from "@mantine/charts";
import { ConfigPanel } from "@/widgets/config-panel/config-panel";

export const generateMetadata = getPageMetadataResolver(
  async ({ pageProps }) => {
    /**
     * @todo: fetch seller info title by id here
     */

    return {
      title: "Управление группами",
    };
  }
);

const Main: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <ConfigPanel />
    </AdminLayoutBodyContainer>
  );
};

export default Main;
