"use client";

import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { CustomBadge, HeaderTitle, StyledDataTable, TReactFC } from "@/shared";
import { AreaChart, DonutChart } from "@mantine/charts";
import { Center, Grid, Paper, Text } from "@mantine/core";
import dayjs from "dayjs";

export const fermers = [
  { name: "Фермеры", value: 400, color: "green.7" },
  //   { name: "Сельскохозяйственные предприятия", value: 300, color: "yellow.6" },
  //   { name: "Детские сады", value: 100, color: "teal.6" },
  //   { name: "Школы", value: 200, color: "gray.6" },
  //   { name: "Дома-интернаты", value: 200, color: "gray.6" },
];

export interface IAnalyticChartData {
  id: string;
  date: string;
  total: number;
}

export interface IAnalyticChart {
  data: IAnalyticChartData[];
}
//generate mock data
const mockAnalyticChart: IAnalyticChart = {
  data: Array.from({ length: 10 }, (_, index) => ({
    id: index.toString(),
    date: dayjs().subtract(index, "day").format("DD.MM.YYYY"),
    total: Math.floor(Math.random() * 1000),
  })),
};

export const BillingPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <HeaderTitle title="Главная панель" />
      </AdminLayoutHeaderPortal>

      <Grid>
        <Grid.Col span={6}>
          <Paper
            style={{
              padding: "30px 20px 30px 20px",
              borderRadius: 20,
              boxShadow: "0px 5px 20px 0px #0000000D",
            }}
          >
            <Center>
              <DonutChart
                w={320}
                h={320}
                size={280}
                withLabelsLine
                labelsType="value"
                withLabels
                data={fermers}
                thickness={50}
                chartLabel="Количество фермеров"
                paddingAngle={3}
              />
            </Center>
          </Paper>
        </Grid.Col>
        <Grid.Col span={6}>
          <StyledDataTable
            highlightOnHover
            withBorder
            borderRadius={20}
            totalRecords={17}
            style={{
              height: "420px",
            }}
            columns={[
              {
                accessor: "invoice",
                title: "Счет",
              },
              {
                accessor: "status",
                title: "Статус",
                render: ({ status }) => {
                  return (
                    <CustomBadge
                      color={status === "paid" ? "#CCF4B8" : "#FFE8E4"}
                      label={status === "paid" ? "Оплачено" : "Не оплачено"}
                      boxColor={status === "paid" ? "#58A337" : "#FF4243"}
                    />
                  );
                },
              },
            ]}
            records={[
              {
                invoice: "INV-2024-78392",
                status: "paid",
                id: "1",
              },
              {
                invoice: "INV-2024-45671",
                status: "unpaid",
                id: "2",
              },
              {
                invoice: "INV-2024-23456",
                status: "unpaid",
                id: "3",
              },
              {
                invoice: "INV-2024-90123",
                status: "unpaid",
                id: "4",
              },
              {
                invoice: "INV-2024-56789",
                status: "unpaid",
                id: "5",
              },
              {
                invoice: "INV-2024-34567",
                status: "unpaid",
                id: "6",
              },
              {
                invoice: "INV-2024-12345",
                status: "paid",
                id: "11",
              },
              {
                invoice: "INV-2024-89012",
                status: "unpaid",
                id: "12",
              },
              {
                invoice: "INV-2024-56789",
                status: "unpaid",
                id: "13",
              },

              {
                invoice: "INV-2024-89012",
                status: "paid",
                id: "14",
              },
              {
                invoice: "INV-2024-56789",
                status: "unpaid",
                id: "15",
              },
              {
                invoice: "INV-2024-34567",
                status: "unpaid",
                id: "16",
              },
              {
                invoice: "INV-2024-12345",
                status: "paid",
                id: "17",
              },
            ]}
          />
        </Grid.Col>
      </Grid>

      <Paper
        mt="md"
        style={{
          padding: "30px 20px 30px 20px",
          borderRadius: 20,
          boxShadow: "0px 5px 20px 0px #0000000D",
        }}
      >
        <Text mb={10} c="#2A3547" fz={18} fw={700}>
          Расход воды за период
        </Text>

        <AreaChart
          h={300}
          data={
            mockAnalyticChart?.data
              ? mockAnalyticChart.data.map((item) => ({
                  ...item,
                  date: item.date,
                }))
              : []
          }
          dataKey="date"
          series={[
            {
              name: "total",
              color: "#FF705D",
              label: "Расход",
            },
          ]}
          curveType="linear"
        />
      </Paper>
    </>
  );
};
