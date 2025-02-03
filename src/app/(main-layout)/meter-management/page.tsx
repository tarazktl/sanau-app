import { NextPage } from "next";
import { Suspense } from "react";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { MeterManagementPanel } from "@/widgets/meter-management-panel/meter-management-panel";

export const generateMetadata = getPageMetadataResolver(async({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */

  return {
    title: "Конфигурация системы",
  };
});

const MeterManagement: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<div>Loading...</div>}>
        <MeterManagementPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default MeterManagement;
