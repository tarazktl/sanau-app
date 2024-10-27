import { NavLinkProps } from "@mantine/core";

export type TNavLink =
  | {
      title: string;
      icon?: React.ReactNode;
      navLinkProps?: NavLinkProps;
      href: string;
    }
  | {
      title: string;
      icon?: React.ReactNode;
      navLinkProps?: NavLinkProps;

      children: {
        title: string;
        href: string;
        icon?: React.ReactNode;
      }[];
    };
