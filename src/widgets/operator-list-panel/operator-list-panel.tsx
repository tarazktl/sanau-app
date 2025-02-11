"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { OperatorListTable } from "@/features/operator/operator-list/operator-list-table";
import {
  HeaderTitle,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { Button, Group } from "@mantine/core";
import { Suspense } from "react";
import { useMutation } from "@tanstack/react-query";
import { downloadOperatorExcel } from "@/entities/operator/api/operator-api";
import { IconDownload, IconPlus } from "@tabler/icons-react";
import Link from "next/link";

export const OperatorListPanel: TReactFC = () => {
  const { mutate: downloadOperatorExcelMutation } = useMutation({
    mutationFn: downloadOperatorExcel,
    onSuccess: (data) => {
      const url = window.URL.createObjectURL(new Blob([data]));

      const a = document.createElement("a");
      a.href = url;
      a.download = "operators.xlsx";
      a.click();

      showSuccessNotification({
        updateId: "download",
        notificationProps: {
          title: "Скачивание операторов",
          message: "Успешно скачан список операторов",
        },
      });
    },

    onError: (error) => {
      showErrorNotification({
        updateId: "download",
        notificationProps: {
          title: "Скачивание операторов",
          message: error.message ?? "Ошибка при скачивании операторов",
        },
      });
    },
  });

  const handleDownloadOperatorExcel = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "download",
        title: "Скачивание операторов",
        message: "Скачивание операторов в процессе...",
      },
    });

    await downloadOperatorExcelMutation();
  };

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Операторы" />
          <Group>
            <Button
              leftSection={<IconDownload size={14} />}
              onClick={handleDownloadOperatorExcel}
            >
              Скачать список операторов
            </Button>
            <Button
              component={Link}
              href="/operators/create"
              leftSection={<IconPlus size={14} />}
            >
              Добавить оператора
            </Button>
          </Group>
        </Group>
      </AdminLayoutHeaderPortal>
      <Suspense fallback="Loading...">
        <OperatorListTable />
      </Suspense>
    </>
  );
};
