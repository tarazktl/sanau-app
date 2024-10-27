import { TReactFC } from "@/shared";
import { ColorSchemeScript } from "@mantine/core";

import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import "mantine-datatable/styles.css";
import "dayjs/locale/ru";
import "@mantine/dates/styles.css";
import "@mantine/dropzone/styles.css";

import "@mantine/core/styles.layer.css";
import "mantine-contextmenu/styles.layer.css";
import "@mantine/charts/styles.css";

import "./layout.css";

import { AppProvider } from "@/application/providers/app.provider";

type Props = {
  children: React.ReactNode;
};

const RootLayout: TReactFC<Props> = ({ children, ...props }) => {
  return (
    <html data-mantine-color-scheme="light" suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
};

export default RootLayout;
