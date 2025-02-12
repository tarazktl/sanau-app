import { NextPage } from "next";
import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Suspense } from "react";
import { UsersLogsHistoryPanel } from "@/widgets/users-logs-history-panel/users-logs-history-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */
  return {
    title: "Логи по пользователям",
  };
});

const LogsEmployee: NextPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AdminLayoutBodyContainer withPadding>
        <UsersLogsHistoryPanel />
      </AdminLayoutBodyContainer>
    </Suspense>
  );
};

export default LogsEmployee;
