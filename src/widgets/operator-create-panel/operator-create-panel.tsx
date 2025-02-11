"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import {
  createOperator,
  getOperatorById,
} from "@/entities/operator/api/operator-api";
import { OperatorEditForm } from "@/features/operator-edit/operator-edit-form";
import {
  HeaderTitle,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { match, P } from "ts-pattern";
import { AdminLayoutHeader } from "../layouts/AdminLayout/components/AdminLayoutHeader";
import { Button, Group } from "@mantine/core";
import { ICreateOperator } from "@/entities/operator/types/operatorType";
import { useRouter } from "next/navigation";

export const OperatorCreatePanel: TReactFC = () => {
  const { push } = useRouter();

  const queryClient = useQueryClient();

  const { mutate: createOperatorMutation } = useMutation({
    mutationFn: (values: ICreateOperator) => createOperator(values),
    onSuccess: (data) => {
      showSuccessNotification({
        updateId: "create-operator",
        notificationProps: {
          title: "Создание оператора",
          message: data.message ?? "Оператор успешно создан",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["operators"] });
      push(`/operators`);
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "create-operator",
        notificationProps: {
          title: "Ошибка при создании оператора",
          message: error.message ?? "Неизвестная ошибка",
        },
      });
    },
  });

  const handleSubmit = (values: ICreateOperator) => {
    showLoadingNotification({
      notificationProps: {
        id: "create-operator",
        title: "Создание оператора",
        message: "Создание оператора...",
      },
    });
    createOperatorMutation(values);
  };

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Создание оператора" />
          <Button type="submit" form="operator-form">
            Сохранить
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>

      <OperatorEditForm onSubmit={handleSubmit} />
    </>
  );
};
