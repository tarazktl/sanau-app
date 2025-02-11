import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";
import { MainPanel } from "@/widgets/main-panel";
import { OperatorListPanel } from "@/widgets/operator-list-panel/operator-list-panel";
import { OperatorEditPanel } from "@/widgets/operator-edit-panel/operator-edit-panel";
import { OperatorGroupPermissionPanel } from "@/widgets/operator-group-permission/operator-group-permission";

export const generateMetadata = getPageMetadataResolver(
  async ({ pageProps }) => {
    /**
     * @todo: fetch seller info title by id here
     */

    return {
      title: "Группы операторов",
    };
  }
);

const OperatorGroupPermissionPage: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <OperatorGroupPermissionPanel />
    </AdminLayoutBodyContainer>
  );
};

export default OperatorGroupPermissionPage;
