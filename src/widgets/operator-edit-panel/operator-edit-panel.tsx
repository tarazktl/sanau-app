"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import {
  getOperatorById,
  updateOperator,
} from "@/entities/operator/api/operator-api";
import {
  ICreateOperator,
  IUpdateOperator,
} from "@/entities/operator/types/operatorType";
import { OperatorEditForm } from "@/features/operator-edit/operator-edit-form";
import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { Button, Group } from "@mantine/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { HeaderTitle } from "@/shared";
import { match, P } from "ts-pattern";

export const OperatorEditPanel: TReactFC = () => {
  const { operatorId } = useParams();
  const { push } = useRouter();
  const queryClient = useQueryClient();
  const { data: operator } = useQuery({
    queryKey: ["operator", operatorId],
    queryFn: () => getOperatorById(operatorId as string),
  });

  const { mutate: updateOperatorMutation } = useMutation({
    mutationFn: (values: IUpdateOperator) => updateOperator(values),
    onSuccess: (data) => {
      showSuccessNotification({
        updateId: "update-operator",
        notificationProps: {
          title: "Обновление оператора",
          message: data.message ?? "Оператор успешно обновлен",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["operators"] });
      queryClient.invalidateQueries({ queryKey: ["operator", operatorId] });
      push(`/operators`);
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "update-operator",
        notificationProps: {
          title: "Ошибка при обновлении оператора",
          message: error.message ?? "Неизвестная ошибка",
        },
      });
    },
  });

  const handleSubmit = (values: ICreateOperator) => {
    showLoadingNotification({
      notificationProps: {
        id: "update-operator",
        title: "Обновление оператора",
        message: "Обновление оператора...",
      },
    });
    updateOperatorMutation({
      ...values,
      id: operatorId as string,
    });
  };

  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Редактирование оператора" />
          <Button type="submit" form="operator-form">
            Сохранить
          </Button>
        </Group>
      </AdminLayoutHeaderPortal>
      {match(operator)
        .with(P.nullish, () => <div>Оператор не найден</div>)
        .with(P.select(), (operator) => (
          <OperatorEditForm operator={operator} onSubmit={handleSubmit} />
        ))
        .exhaustive()}
    </>
  );
};
