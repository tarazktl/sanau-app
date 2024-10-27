import { Badge, BadgeProps, Box } from "@mantine/core";
import { TReactFC } from "../types";

interface CustomBadgeProps extends BadgeProps {
  label: string;
  color: string;
  boxColor: string;
}

export const CustomBadge: TReactFC<CustomBadgeProps> = ({
  label,
  color,
  boxColor,
}) => {
  const box = (
    <Box
      style={{
        backgroundColor: boxColor,
        borderRadius: "10px",
        height: 6,
        width: 6,
        marginRight: 2,
      }}
    />
  );

  return (
    <Badge
      styles={{
        root: { padding: "4px 8px 4px 4px" },
        label: { color: "#101828", fontSize: 11, fontWeight: 500 },
      }}
      radius={10}
      color={color}
      leftSection={box}
    >
      {label}
    </Badge>
  );
};
