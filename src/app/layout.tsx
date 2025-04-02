import { ColorSchemeScript } from "@mantine/core";

import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import "mantine-datatable/styles.css";
import "dayjs/locale/ru";
import "@mantine/dates/styles.css";
import "@mantine/dropzone/styles.css";

import "@mantine/core/styles.layer.css";
import "mantine-contextmenu/styles.layer.css";
import "react-photo-view/dist/react-photo-view.css";
//import "rc-tree/assets/index.css";

import "./layout.css";

import { AppProvider } from "@/application/providers/app.provider";
import React, { FC, Ref } from "react";

import favicon from "../../public/favicon.ico";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
        />
        <link rel="icon" href={favicon.src} type="image/x-icon" />

      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
