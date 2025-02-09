import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { Box } from "@mantine/core";
import { RelayPanel } from "../../../widgets/relay-panel";
import { ProfilePanel } from "@/widgets/profile-panel/profile-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Профиль",
  };
});

const ProfilePage: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <ProfilePanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default ProfilePage;
