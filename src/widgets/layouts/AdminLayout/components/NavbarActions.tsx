"use client";

import { getCurrentUser } from "@/entities/current-user/api/current-user-api";
import {
  AUTH_TOKEN_COOKIE,
  DeprecatedImagePreview,
  ImagePreview,
} from "@/shared";

import { TReactFC } from "@/shared/types";
import { Divider, Group, Menu, Stack, Text } from "@mantine/core";
import { IconLogout, IconUser } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { deleteCookie } from "cookies-next";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export const NavbarActions: TReactFC = () => {
  const { push } = useRouter();

  const pathname = usePathname();

  const { data: profile } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });

  const onLogout = () => {
    deleteCookie(AUTH_TOKEN_COOKIE);
    deleteCookie("refreshToken");
    push("/auth/sign-in");
    window.location.reload();
  };

  return (
    <Stack gap={14} pb="md">
      <Divider color="#E5F1FF" />
      <Menu withArrow offset={-10} width={200} shadow="md">
        <Menu.Target>
          {/* <UserButton
            firstName={profile?.firstName || ""}
            lastName={profile?.lastName || ""}
            userName={profile?.username || ""}
          /> */}
          <Group align="center">
            <DeprecatedImagePreview
              radius={10}
              isEditable={false}
              url={""}
              width={40}
              height={40}
            />
            <Stack gap={0}>
              <Text size="sm" fw={600}>
                {profile?.firstname}
              </Text>
              <Text size="sm" c="dimmed">
                {profile?.lastname}
              </Text>
            </Stack>
          </Group>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item
            component={Link}
            href="/profile"
            leftSection={<IconUser size={14} />}
          >
            Профиль
          </Menu.Item>
          <Menu.Item onClick={onLogout} leftSection={<IconLogout size={14} />}>
            Выход
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Stack>
  );
};
