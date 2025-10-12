import { TReactFC } from "@/shared/types";
import {
  ActionIcon,
  FactoryPayload,
  MantineSize,
  Menu,
  Portal,
} from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import { ReactNode } from "react";

export interface IOptionsMenuButton {
  menuItems: ReactNode;
  width?: number;
  icon?: ReactNode;
  trigger?: "click" | "hover" | "click-hover";
  variant?: FactoryPayload["variant"] extends string
    ? FactoryPayload["variant"] | (string & {})
    : string;
  buttonSize?: MantineSize | (string & {}) | number;
  buttonColor?: string;
}

export const OptionsMenuButton: TReactFC<IOptionsMenuButton> = ({
  menuItems,
  width = 200,
  icon = <IconDotsVertical size="1rem" />,
  trigger = "click",
  variant = "subtle",
  buttonSize = "md",
  buttonColor = "gray",
}) => {
  return (
    <Menu shadow="md" width={width} position="bottom-start" trigger={trigger}>
      <Menu.Target>
        <ActionIcon
          variant={variant}
          size={buttonSize}
          color={buttonColor}
          onClick={(event) => event.stopPropagation()}
        >
          {icon}
        </ActionIcon>
      </Menu.Target>

      <Portal>
        <Menu.Dropdown onClick={(event) => event.stopPropagation()}>
          {menuItems}
        </Menu.Dropdown>
      </Portal>
    </Menu>
  );
};
