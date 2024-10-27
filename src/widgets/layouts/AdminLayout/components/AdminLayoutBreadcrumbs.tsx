import { ActionIcon, Button, Group } from "@mantine/core";
import { HOME_PAGE_PATH, IconHome, TReactFC } from "@/shared";

import { Text } from "@mantine/core";
import { Fragment } from "react";
import classes from "./AdminLayoutHeader.module.css";
import Link from "next/link";

export const AdminLayoutBreadcrumbs: TReactFC = () => {
  return (
    <Group wrap="nowrap" className={classes.breadcrumbsWrapper} gap="xs">
      <ActionIcon
        size="sm"
        component={Link}
        href={HOME_PAGE_PATH}
        color="dark.3"
        variant="subtle"
        className={classes.breadcrumbsHomeButton}
      >
        <IconHome />
      </ActionIcon>

      <Text>/</Text>

      {/* {breadcrumbs.map((item, index) => {
        const label = item.label;

        return (
          <Fragment key={item.href}>
            <Button
              variant="subtle"
              component={Link}
              href={item.href}
              color="dark.3"
              size="xs"
              className={classes.breadcrumb}
              title={label}
            >
              {label}
            </Button>
            {index < breadcrumbs.length - 1 && <Text>/</Text>}
          </Fragment>
        );
      })} */}
    </Group>
  );
};
