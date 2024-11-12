import { Center, Popover, Text, Textarea } from "@mantine/core";
import { useHover } from "@mantine/hooks";
import { IconInfoCircle } from "@tabler/icons-react";
import { match } from "ts-pattern";

import { forwardRef, useState } from "react";

type HintPopoverProps = {
  text: string | React.ReactNode;
  width?: number;
  icon?: React.ReactNode;
  isText?: boolean;
  openPopover?: "hover" | "click";
};
export function HintPopover({
  text,
  width = 250,
  icon = (
    <Text c="blue" lh={0}>
      <IconInfoCircle size="1.1rem" />
    </Text>
  ),
  isText = true,
  openPopover = "hover",
}: HintPopoverProps) {
  const { hovered, ref } = useHover();

  return (
    <Popover
      trapFocus
      data-id="hint-popover"
      width={width}
      position="bottom"
      withArrow
      shadow="md"
      opened={
        openPopover === "hover"
          ? hovered
          : openPopover === "click"
          ? undefined
          : false
      }
      offset={{
        mainAxis: 10,
        crossAxis: -35,
      }}
    >
      <PopoverTarget icon={icon} ref={ref} />
      <PopoverContent text={text} isText={isText} />
    </Popover>
  );
}

type PopoverTargetProps = {
  icon: React.ReactNode;
};
const PopoverTarget = forwardRef<HTMLDivElement, PopoverTargetProps>(
  (props, ref) => {
    return (
      <Popover.Target>
        <Center
          className="hint-popover-target"
          ref={ref}
          component="span"
          style={{ cursor: "pointer" }}
        >
          {props.icon}
        </Center>
      </Popover.Target>
    );
  }
);
PopoverTarget.displayName = "PopoverTarget";

type PopoverContentProps = {
  text: string | React.ReactNode;
  isText: boolean;
};
function PopoverContent({ text, isText }: PopoverContentProps) {
  return (
    <Popover.Dropdown
      style={{
        backgroundColor: "#EDF5FF",
        boxShadow: "0px 2px 10px rgba(0, 0, 0, 0.25)",
      }}
      className="hint-popover-content"
    >
      {match({ isText, text })
        .with({ isText: true }, () => (
          <Text c="#4D5E80" size="sm">
            {text}
          </Text>
        ))
        .with({ text: typeof text === "string" }, () => (
          <Textarea
            variant="unstyled"
            rows={4}
            minRows={4}
            value={text as string}
          />
        ))
        .otherwise(() => (
          <>{text}</>
        ))}
    </Popover.Dropdown>
  );
}
