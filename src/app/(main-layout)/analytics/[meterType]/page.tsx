import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { Box } from "@mantine/core";
import { AccessTemplatePanel } from "@/widgets/access-tamplate-panel";
import { AnalyticPanel } from "@/widgets/analytic-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Аналитика",
  };
});

const Analytic: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <AnalyticPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default Analytic;
