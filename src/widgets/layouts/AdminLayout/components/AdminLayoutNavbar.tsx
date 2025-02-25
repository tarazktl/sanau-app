"use client";

import {
  ActionIcon,
  AppShellNavbar,
  AppShellSection,
  AspectRatio,
  Box,
  Divider,
  Group,
  NavLink,
  ScrollAreaAutosize,
  Stack,
  ThemeIcon,
  Title,
  Text,
} from "@mantine/core";
import { useClickOutside } from "@mantine/hooks";
import { useState } from "react";
import { ADMIN_NAV_LINKS, TAdminNavLink } from "../constants";
import { isLinkActive } from "../utils";

import classes from "./AdminLayoutNavbar.module.css";
import { IconHome, TReactFC } from "@/shared";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { NavbarActions } from "./NavbarActions";
import Image from "next/image";
export const AdminLayoutNavbar: TReactFC = () => {
  const pathname = usePathname();

  return (
    <AppShellNavbar p="xs" bg="#E9EEF3" zIndex={100} pt="xs" withBorder={false}>
      <AppShellSection
        px="md"
        pt="lg"
        pr="xl"
        style={{
          backgroundColor: "#fff",
          borderTopLeftRadius: "var(--mantine-radius-md)",
          borderTopRightRadius: "var(--mantine-radius-md)",
        }}
      >
        <Group gap="xs" justify="space-between">
          <Image
            src="/images/main-logo.png"
            alt="logo"
            width={120}
            height={28}
          />
          {/* <Stack align="flex-end" gap={0}>
            <Title order={3} style={{ color: "black" }}>
              SANAU
            </Title>
            <Text lh={0.5} fz={11} c="dimmed">
              SaaS
            </Text>
          </Stack> */}
        </Group>
        <Divider mt="lg" color="#E5F1FF" />
      </AppShellSection>

      <AppShellSection
        grow
        px="xs"
        style={{
          backgroundColor: "#fff",
        }}
      >
        <ScrollAreaAutosize
          h={"calc(100vh - 200px)"}
          scrollHideDelay={0}
          type="never"
        >
          <Stack align="center" pt={16} gap="xs">
            {ADMIN_NAV_LINKS.map((link, index) => (
              <NavLinkComponent
                key={`${link.href}-${index}`}
                link={link}
                pathname={pathname}
              />
            ))}
          </Stack>
        </ScrollAreaAutosize>
      </AppShellSection>

      <AppShellSection
        px="md"
        style={{
          backgroundColor: "#fff",
          borderBottomLeftRadius: "var(--mantine-radius-md)",
          borderBottomRightRadius: "var(--mantine-radius-md)",
        }}
      >
        <NavbarActions />
      </AppShellSection>
    </AppShellNavbar>
  );
};

const NavLinkComponent: TReactFC<{ link: TAdminNavLink; pathname: string }> = ({
  link,
  pathname,
}) => {
  return (
    <NavLink
      component={Link}
      key={link.href}
      href={`${link.href}`}
      active={isLinkActive(link, pathname)}
      className={classes.link}
      leftSection={
        <ThemeIcon size="lg" c="#737980" bg="#E5F1FF">
          {link.icon}
        </ThemeIcon>
      }
      label={link.label}
      fw={500}
      c={isLinkActive(link, pathname) ? "#3B3B3B" : "#737980"}
      bg={isLinkActive(link, pathname) ? "#F9FCFF" : "transparent"}
      style={{ borderRadius: 8 }}
      childrenOffset={32}
      classNames={{
        collapse: classes.collapse,
        children: classes.children,
      }}
    >
      {link.links &&
        link.links.map((subLink) => (
          <NavLink
            childrenOffset={0}
            component={Link}
            w={"100%"}
            fw={500}
            key={subLink.href}
            href={`${subLink.href}`}
            active={isLinkActive(subLink, pathname)}
            label={subLink.label}
            c={isLinkActive(subLink, pathname) ? "#3B3B3B" : "#737980"}
            bg={isLinkActive(subLink, pathname) ? "#F9FCFF" : "transparent"}
            style={{ borderRadius: 8 }}
          />
        ))}
    </NavLink>
  );
};
