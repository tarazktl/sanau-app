import { MonitoringList } from "@/entities/monitoring/types/monitoring-type";
import {
  Divider,
  Group,
  Stack,
  Text,
  Grid,
  Tooltip,
  Center,
  Box,
} from "@mantine/core";

import dayjs from "dayjs";
import { DataTableColumn } from "mantine-datatable";

function getBgColor(qtyOfCorrectData: number, qtyOfInvalidData: number) {
  const sum = qtyOfCorrectData + qtyOfInvalidData;
  if (sum === 0 || qtyOfCorrectData === 0) {
    return "var(--mantine-color-red-7)"; // вообще нет корректных данных
  }
  const percent = (100 * qtyOfCorrectData) / sum;

  if (percent >= 60) {
    return "var(--mantine-color-green-7)"; // 60–100% успешно
  } else if (percent >= 40) {
    return "var(--mantine-color-yellow-7)"; // 40–60%
  } else if (percent >= 20) {
    return "var(--mantine-color-orange-7)"; // 20–40%
  } else {
    return "var(--mantine-color-red-7)"; // < 20%
  }
}

/**
 * Хук, возвращающий колонки таблицы
 * @param data Массив объектов MonitoringList
 * @returns Массив колонок для mantine-datatable
 */
export const useGetMonitoringColumns = (
  data: MonitoringList | undefined
): DataTableColumn<MonitoringList>[] => {
  if (!data) {
    return [];
  }

  // Базовые столбцы
  const baseColumns: DataTableColumn<MonitoringList>[] = [
    {
      accessor: "name",
      title: "Наименование ПУ",
    },
    {
      accessor: "serialNumber",
      title: "Серийный №",
    },
  ];

  console.log("data", data);

  // Если данных нет - возвращаем только базовые столбцы
  if (!data.data.length) {
    return baseColumns;
  }

  // Предположим, что "динамические" столбцы зависят
  // от data[0].data — т.е. берем массив дат/показаний
  const dynamicColumns: DataTableColumn<MonitoringList>[] = data.data.map(
    (dayItem, idx) => {
      return {
        // Уникальный accessor. Можно, например, использовать индекс
        // или саму дату (но дату - лучше очистить от потенциально
        // «опасных» символов, если она содержит двоеточия и т.д.)
        accessor: `date-${idx}`,
        // Вычисляем ширину: в примере, как у вас
        width:
          dayItem.meterData.length === 1
            ? "220px"
            : `calc(40px + ${dayItem.meterData.length * 30}px)`,
        title: <>Показания за {dayItem.date}</>,
        textAlignment: "center",

        // render - это отрисовка ячейки:
        render: (record) => {
          /**
           * record — весь объект MonitoringList, т.е. одна «строка» таблицы
           * dayItem  — «эталонная» дата/показания из data[0].data,
           *           по которой мы строим колонку
           */
          const found = record.data.find((elem) => elem.date === dayItem.date);

          // Если не нашли нужную дату, показываем какую-нибудь заглушку:
          if (!found) {
            return <Text color="dimmed">—</Text>;
          }

          // Иначе рисуем Grid с ячейками:
          return (
            <Box
              pl="xs"
              style={{
                cursor: "pointer",
              }}
            >
              <Grid justify="revert" align="center">
                {found.meterData.map((e) => (
                  <Grid.Col
                    key={e.date}
                    pl={2}
                    pr={2}
                    w="50px"
                    span="auto"
                    style={{
                      maxWidth: "31px",

                      justifyContent: "revert",
                    }}
                  >
                    <Tooltip
                      withArrow
                      position="bottom"
                      color="blue"
                      label={
                        <Stack gap={1}>
                          <Center>
                            <Text>{e.date}</Text>
                          </Center>
                          <Divider />
                          <Group justify="space-between">
                            <Text>Корректные данные</Text>
                            <Text>{e.qtyOfCorrectData}</Text>
                          </Group>
                          <Group justify="space-between">
                            <Text>Некорректные данные</Text>
                            <Text>{e.qtyOfInvalidData}</Text>
                          </Group>
                          <Group justify="space-between">
                            <Text>Не считалось</Text>
                            <Text>{e.qtyOfUnreadData}</Text>
                          </Group>
                        </Stack>
                      }
                    >
                      <Text
                        style={{
                          borderRadius: "5px",
                          padding: "4px",
                          textAlign: "center",
                          maxWidth: "28px",
                        }}
                        fw={500}
                        size="xs"
                        c="white"
                        maw="50px"
                        bg={getBgColor(e.qtyOfCorrectData, e.qtyOfInvalidData)}
                      >
                        {dayjs(e.date).format("DD")}
                      </Text>
                    </Tooltip>
                  </Grid.Col>
                ))}
              </Grid>
            </Box>
          );
        },
      };
    }
  );

  return [...baseColumns, ...dynamicColumns];
};
