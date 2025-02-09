import { NextPage } from "next";

import { getPageMetadataResolver } from "@/shared";
import { AdminLayoutBodyContainer } from "@/entities/admin-layout";
import { Box } from "@mantine/core";

import { Suspense } from "react";
import { ChatBotPanel } from "@/widgets/chat-bot-panel/chat-bot-panel";

export const generateMetadata = getPageMetadataResolver(({ pageProps }) => {
  /**
   * @todo: fetch seller info title by id here
   */

  return {
    title: "Чат-бот",
  };
});

const ChatBotPage: NextPage = () => {
  return (
    <AdminLayoutBodyContainer withPadding>
      <Suspense fallback={<Box>Loading...</Box>}>
        <ChatBotPanel />
      </Suspense>
    </AdminLayoutBodyContainer>
  );
};

export default ChatBotPage;
