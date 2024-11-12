"use client";

import { Button, Center, Image, Stack, Text, Title } from "@mantine/core";
import { IconReload } from "@tabler/icons-react";
import NextImage from "next/image"; // используем next/image
import errorImage from "../../../public/images/error-404.png";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.log("error", error.message);
  return (
    <Center h={"calc(100vh - 300px)"}>
      <Stack align="center">
        <Image
          component={NextImage} // используем next/image
          maw={200}
          mah={200}
          width={200}
          height={200}
          src={errorImage ?? null}
          alt="Error"
          priority
        />
        <Title order={2}>Что-то пошло не так!</Title>
        {error.message && (
          <Text maw={400} ta="center" lineClamp={3} c="dimmed">
            {error.message}
          </Text>
        )}
        <Button leftSection={<IconReload size={18} />} onClick={() => reset()}>
          Попробовать снова
        </Button>
      </Stack>
    </Center>
  );
}
