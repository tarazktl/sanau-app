"use client";

import { MantineProvider } from "@mantine/core";
import { DatesProvider } from "@mantine/dates";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "dayjs/locale/kk";
import "dayjs/locale/ru";
import { match } from "ts-pattern";

import { useMemo } from "react";
import { Provider } from "react-redux";

import { globalModalList } from "@/features/modal/modal.config";

import {
  composeProviders,
  createProvider,
} from "@/shared/context/compose-providers";
import { getThemeWithFont } from "../theme";
import { oFetch } from "@/shared";
import { Inter } from "next/font/google";
import { ContextMenuProvider } from "mantine-contextmenu";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { StompSessionProvider } from "react-stomp-hooks";

type AppProviderProps = { children: React.ReactNode };

export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: false,
});

const theme = getThemeWithFont(inter.style);

const tanstackQueryClient = new QueryClient({
  // defaultOptions: {
  //   queries: {
  //   },
  // },
});

function useProviders() {
  return [
    createProvider(QueryClientProvider, { client: tanstackQueryClient }),
    createProvider(MantineProvider, { theme }),
    createProvider(StompSessionProvider, {
      url: "ws://89.218.1.74:9085/web-socket",
    }),
    createProvider(NuqsAdapter),
    createProvider(ContextMenuProvider),
    createProvider(DatesProvider, { settings: { locale: "ru" } }),
    createProvider(ModalsProvider, {
      modalProps: { centered: true },
      modals: globalModalList,
    }),
  ];
}

export function AppProvider({ children }: AppProviderProps) {
  const providers = useProviders();
  const ComposedProviders = useMemo(
    () => composeProviders(providers),
    [providers]
  );

  return (
    <ComposedProviders>
      <Notifications style={{ width: "fit-content" }} position="top-right" />
      {children}
    </ComposedProviders>
  );
}
