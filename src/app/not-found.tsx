import Link from "next/link";

import imageUrl from "../../public/images/error-404.png";
import { Button } from "@mantine/core";
import { IconReload } from "@tabler/icons-react";
import Image from "next/image";

export default function NotFound() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
      }}
    >
      <h2>404 - Страница не найдена</h2>
      <Image width={300} alt="Error" height={300} src={imageUrl} />
      <Button
        variant="light"
        leftSection={<IconReload size={18} />}
        component={Link}
        href="/main"
        passHref
      >
        Вернуться на главную
      </Button>
    </div>
  );
}
