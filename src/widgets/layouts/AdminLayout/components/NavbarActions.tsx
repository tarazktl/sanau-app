"use client";

import {
  AUTH_TOKEN_COOKIE,
  DeprecatedImagePreview,
  ImagePreview,
} from "@/shared";

import { TReactFC } from "@/shared/types";
import { Divider, Group, Menu, Stack, Text } from "@mantine/core";
import { IconLogout } from "@tabler/icons-react";
import { deleteCookie } from "cookies-next";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export const NavbarActions: TReactFC = () => {
  const { push } = useRouter();

  const pathname = usePathname();

  // const { profile } = useGetProfileQuery(undefined, {
  //   selectFromResult: ({ data, ...rest }) => ({
  //     profile: data,
  //     ...rest,
  //   }),
  //   //refetchOnMountOrArgChange: true,
  // });

  const onLogout = () => {
    deleteCookie(AUTH_TOKEN_COOKIE);
    deleteCookie("refreshToken");
    push("/auth/sign-in");
    window.location.reload();
    console.log("logout");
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
                {" "}
              </Text>
              <Text size="sm" c="dimmed">
                {" "}
              </Text>
            </Stack>
          </Group>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item onClick={onLogout} leftSection={<IconLogout size={14} />}>
            Выход
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Stack>
  );
};
