"use client";

import {
  Badge,
  Button,
  MantineThemeComponent,
  Menu,
  NavLink,
  Pill,
} from "@mantine/core";
import {
  badgeClasses,
  buttonClasses,
  menuClasses,
  navLinkClasses,
  pillClasses,
} from "./themeComponentsStyles";

export const MANTINE_THEME_COMPONENTS: Record<string, MantineThemeComponent> = {
  Menu: Menu.extend({ classNames: menuClasses }),
  Badge: Badge.extend({ classNames: badgeClasses }),
  Button: Button.extend({ classNames: buttonClasses }),
  NavLink: NavLink.extend({ classNames: navLinkClasses }),
  Pill: Pill.extend({ classNames: pillClasses }),
};
