import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { Box } from "@mantine/core";
import { AccessTemplatePanel } from "@/widgets/access-tamplate-panel";
import { AccessTemplateEditPanel } from "@/widgets/access-tamplate-edit-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Шаблоны прав доступа",
  };
});

const RelayMeter: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <AccessTemplateEditPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default RelayMeter;
