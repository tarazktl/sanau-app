import { ICON_SIZE, TReactFC } from "@/shared";
import { Box, Button, Image, Stack, Text } from "@mantine/core";
import { IconPlus, IconUserPlus } from "@tabler/icons-react";
import Link from "next/link";

interface IEmptyPageProps {
  title: string;
  description: string;
  buttonText?: string;
  href?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  height?: number | string;
}

export const EmptyPage: TReactFC<IEmptyPageProps> = ({
  title,
  description,
  href,
  buttonText,
  onClick,
  icon,
  height = "calc(100vh - 250px)",
}) => {
  return (
    <Stack h={height} justify="center" gap="xs" align="center">
      {icon ? (
        <Box
          style={{
            fontSize: 100,
            width: 100,
            height: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 50,
            backgroundColor: "#e1e3f4",
          }}
        >
          {icon}
        </Box>
      ) : (
        <Image
          src="/images/empty-app.png"
          alt="Empty"
          maw={100}
          mah={100}
          width={100}
          height={100}
        />
      )}

      <Text fw={500}>{title}</Text>

      <Text mb="xs" c="dimmed" maw={300} lineClamp={2} ta="center">
        {description}
      </Text>

      {href && (
        <Button
          leftSection={<IconPlus size={ICON_SIZE} />}
          w={200}
          component={Link}
          href={href}
          passHref
        >
          {buttonText}
        </Button>
      )}
      {onClick && (
        <Button
          leftSection={<IconPlus size={ICON_SIZE} />}
          w={224}
          onClick={onClick}
        >
          {buttonText}
        </Button>
      )}
    </Stack>
  );
};
