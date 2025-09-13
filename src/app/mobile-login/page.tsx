"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Button, PasswordInput, TextInput, Text, Box, rem
} from "@mantine/core";
import { useForm, zodResolver } from "@mantine/form";
import { IconAt, IconEye, IconEyeOff, IconLock } from "@tabler/icons-react";
import { useFocusOnMount, showLoadingNotification, showSuccessNotification, showErrorNotification } from "@/shared";
import { getValidationSchema } from "@/features/forms/LoginForm/utils/getValidationSchema";

export default function MobileAuthPage() {
  const router = useRouter();
  const ref = useFocusOnMount();
  const [loading, setLoading] = useState(false);

  // если юзер уже авторизован — можно сделать быстрый пинг на свой /api/me и сразу редиректить на главную
  useEffect(() => {
    // (опционально) проверь сессию и router.replace("/") если валидна
  }, []);

  const form = useForm({
    initialValues: { login: "", password: "" },
    validate: zodResolver(getValidationSchema()),
  });

  const handleSubmit = async (values: { login: string; password: string }) => {
    showLoadingNotification({
      notificationProps: { id: "login", title: "Вход", message: "Авторизация..." },
    });

    setLoading(true);
    try {
      const res = await fetch("/api/auth/sign-in-mobile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.message || "Не удалось войти");
      }

      showSuccessNotification({
        updateId: "login",
        notificationProps: { title: "Успешно", message: "Вы вошли в систему" },
      });

      // после успешного логина сразу на главную
      router.replace("/");
    } catch (e: any) {
      showErrorNotification({
        updateId: "login",
        notificationProps: { title: "Ошибка входа", message: e?.message ?? "Не удалось войти" },
      });
    } finally {
      setLoading(false);
    }
  };

  const icon = (
    <IconLock style={{ width: rem(40), height: rem(40), color: "#000" }} stroke={2} />
  );
  const iconAt = (
    <IconAt style={{ width: rem(40), height: rem(40), color: "#000" }} stroke={2} />
  );

  return (
    <Box w="100%" maw={600} p="md">
      <Text ta="start" fz={28} fw={700} mb={4}>
        Вход (моб. приложение)
      </Text>
      <Text mb={28} fz={14} c="dimmed">
        Авторизация для мобильного клиента
      </Text>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          mb={14}
          placeholder="Логин"
          ref={ref}
          disabled={loading}
          leftSection={iconAt}
          {...form.getInputProps("login")}
        />
        <PasswordInput
          mb={16}
          placeholder="Пароль"
          disabled={loading}
          visibilityToggleIcon={({ reveal }) =>
            reveal ? (
              <IconEye style={{ width: rem(40), height: rem(40), color: "#000" }} stroke={2} />
            ) : (
              <IconEyeOff style={{ width: rem(40), height: rem(40), color: "#000" }} stroke={2} />
            )
          }
          leftSection={icon}
          {...form.getInputProps("password")}
        />

        <Button type="submit" color="blue.8" fullWidth loading={loading} mb="md">
          Войти
        </Button>
      </form>
    </Box>
  );
}
