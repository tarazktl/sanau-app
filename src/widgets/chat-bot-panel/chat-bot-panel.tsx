"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { Relay } from "@/features/relay/relay.ui";
import { HeaderTitle, MeterTypeTabs, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const ChatBotPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Чат-бот" />
      </AdminLayoutHeaderPortal>
      <iframe
        src="https://www.chatbase.co/chatbot-iframe/mzbed0kQJEWlh15n8201b"
        width="100%"
        height={"100%"}
        style={{
          minHeight: "calc(100vh - 100px)",
          border: "none",
          width: "100%",
          background: "transparent",
          borderRadius: "10px",
        }}
      ></iframe>
    </>
  );
};
