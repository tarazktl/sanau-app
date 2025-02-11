import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";
import { OperatorListPanel } from "@/widgets/operator-list-panel/operator-list-panel";
import { OperatorEditPanel } from "@/widgets/operator-edit-panel/operator-edit-panel";
import { OperatorCreatePanel } from "@/widgets/operator-create-panel/operator-create-panel";

export const generateMetadata = getPageMetadataResolver(
  async ({ pageProps }) => {
    /**
     * @todo: fetch seller info title by id here
     */

    return {
      title: "Создание оператора",
    };
  }
);

const OperatorCreatePage: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <OperatorCreatePanel />
    </AdminLayoutBodyContainer>
  );
};

export default OperatorCreatePage;
