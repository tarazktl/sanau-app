"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { CustomBadge, HeaderTitle, StyledDataTable, TReactFC } from "@/shared";
import { AreaChart, DonutChart } from "@mantine/charts";
import { Center, Grid, Paper, Text, TextInput } from "@mantine/core";
import dayjs from "dayjs";

type TRequest = {
  id: string;
  personalAccount: string;
  fullName: string;
  address: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  tariff: string;
  amount: number;
  type: "on" | "off";
};

//generate mock data
//generate mock data
const mockRequests: TRequest[] = Array.from({ length: 10 }, (_, index) => ({
  id: index.toString(),
  personalAccount: `1234567890${index}`,
  fullName: `Иванов Иван Иванович${index}`,
  address: `ул. Ленина, д. 1${index}`,
  status: "pending",
  createdAt: dayjs().subtract(index, "day").format("DD.MM.YYYY"),
  tariff: "100",
  amount: 1000,
  type: "on",
}));

export const RequestsPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Заявки" />
      </AdminLayoutHeaderPortal>
      <TextInput mb={20} placeholder="Поиск" />
      <StyledDataTable
        columns={[
          {
            accessor: "personalAccount",
            title: "Лицевой счет",
          },
          {
            accessor: "fullName",
            title: "ФИО",
          },
          {
            accessor: "address",
            title: "Адрес",
          },
          {
            accessor: "status",
            title: "Статус",
            render: ({ status }) => {
              return (
                <CustomBadge
                  color={status === "pending" ? "#FFE8E4" : "#CCF4B8"}
                  label={status === "pending" ? "Ожидает" : "Оплачено"}
                  boxColor={status === "pending" ? "#FF4243" : "#58A337"}
                />
              );
            },
          },
          {
            accessor: "createdAt",
            title: "Дата",
          },
          {
            accessor: "tariff",
            title: "Тариф",
          },
          {
            accessor: "amount",
            title: "Сумма",
          },
          {
            accessor: "type",
            title: "Заявка на",
            render: ({ type }) => {
              return type === "on" ? "Включение" : "Отключение";
            },
          },
        ]}
        records={mockRequests}
      />
    </>
  );
};
