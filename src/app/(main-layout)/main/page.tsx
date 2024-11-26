import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";
import { BarChart } from "@mantine/charts";

export const generateMetadata = getPageMetadataResolver(
  async ({ pageProps }) => {
    /**
     * @todo: fetch seller info title by id here
     */

    return {
      title: "Главная",
    };
  }
);

const Main: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <MainPanel />
    </AdminLayoutBodyContainer>
  );
};

export default Main;
