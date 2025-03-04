import { ActionIcon, Group, Title } from "@mantine/core";
import { TReactFC } from "../types";
import { IconChevronLeft } from "@tabler/icons-react";
import Link from "next/link";

interface HeaderTitleProps {
  title: string;
  href?: string;
}

export const HeaderTitle: TReactFC<HeaderTitleProps> = ({ title, href }) => {
  return (
    <Group gap="xs">
      {href && (
        <ActionIcon
          component={Link}
          href={href}
          variant="transparent"
          size="sm"
        >
          <IconChevronLeft size={16} />
        </ActionIcon>
      )}
      <Title order={2} lineClamp={1} title={title}>
        {title}
      </Title>
    </Group>
  );
};
