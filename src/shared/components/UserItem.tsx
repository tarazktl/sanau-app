import {
  Group,
  AspectRatio,
  Stack,
  ActionIcon,
  Image,
  Text,
} from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import { TReactFC } from "../types";
import NextImage from "next/image";

interface UserItemProps {
  user: any;
  hasActions?: boolean;
}

export const UserItem: TReactFC<UserItemProps> = ({ user, hasActions }) => {
  const { firstName, lastName, position, avatar } = user;

  return (
    <Group justify="space-between">
      <Group gap="sm">
        <AspectRatio ratio={1}>
          <Image
            component={NextImage}
            width={40}
            height={40}
            radius="sm"
            alt="user"
            src={avatar?.url ? avatar.url : "/images/default-avatar.png"}
          />
        </AspectRatio>
        <Stack gap={5}>
          <Text size="sm">{`${firstName.slice(0, 1)}. ${lastName}`}</Text>
          <Text size="xs" c="dimmed">
            {position?.name}
          </Text>
        </Stack>
      </Group>
      {hasActions && (
        <ActionIcon variant="subtle" c="gray" size="sm">
          <IconDotsVertical />
        </ActionIcon>
      )}
    </Group>
  );
};
