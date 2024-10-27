import { NextPage } from "next";
import { AppProps } from "next/app";
import { ReactElement, ReactNode } from "react";

export type BaseNextPageWithLayout<
  P = object,
  IP = P,
  Layouts extends string[] = string[]
> = NextPage<P, IP> & {
  /**
   * Controls which layout to use
   */
  layout?: Layouts[number];
  /**
   * Controls whether the page requires authentication
   * @default true
   */
  requireAuth?: boolean;
  /**
   * @deprecated Use proprety "layout" instead
   */
  getLayout?: (page: ReactElement) => ReactNode;
};

export type BaseAppPropsWithLayout<T extends BaseNextPageWithLayout> =
  AppProps & {
    Component: T;
  };
