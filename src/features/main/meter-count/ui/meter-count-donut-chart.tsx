import { IMetersDashboardInfo } from "@/entities/service/types/main-counts";
import { TReactFC } from "@/shared";
import { DonutChart } from "@mantine/charts";
import { Center } from "@mantine/core";
import { ColorSwatch } from "@mantine/core";
import { Divider } from "@mantine/core";
import { Group } from "@mantine/core";
import { Stack } from "@mantine/core";
import { Card, Text } from "@mantine/core";

const RingProgressColor: any = {
  active: "green",
  inactive: "orange",
  deleted: "gray.3",
};
const RingProgressName: any = {
  electric: "Электроэнергия",
  water: "Вода",
  gas: "Газ",
  warm: "Теплоэнергия",
};

const RingProgressCountName: any = {
  active: "Активные",
  inactive: "Неактивные",
  deleted: "Заблокированные",
};

type Transformed = {
  [key: string]: { label: string; count: number }[];
};

export const MeterCountDonutChart: TReactFC<IMetersDashboardInfo> = ({
  total,
  totalCount,
}) => {
  const transformed = totalCount.reduce<Transformed>((result, item) => {
    const { commonType, ...rest } = item;
    result[commonType] = Object.entries(rest)
      .filter(([key]) => key !== "total") // Исключаем ключи с названием "total"
      .map(([key, value]) => ({
        label: key,
        count: value as number, // Приводим значение к числу
      }));
    return result;
  }, {});

  return (
    <Card
      h={"100%"}
      style={{
        boxShadow: "0px 0px 10px 0px rgba(0,0,0,0.1)",
      }}
    >
      <Stack>
        <Group justify="space-between">
          <Text>Общее количество ПУ</Text>
          <Text fw={600}>{total}</Text>
        </Group>
      </Stack>

      <Divider mb={10} mt={10} />
      <Stack gap="xs" align="center">
        <DonutChart
          size={140}
          chartLabel="Электроэнергия"
          thickness={20}
          paddingAngle={4}
          data={
            transformed.electric.map((item) => ({
              name: RingProgressCountName[item.label],
              value: item.count,
              color: RingProgressColor[item.label],
            })) || []
          }
        />

        <DonutChart
          size={140}
          chartLabel="Вода"
          paddingAngle={4}
          thickness={20}
          data={
            transformed.water.map((item) => ({
              name: RingProgressCountName[item.label],
              value: item.count,
              color: RingProgressColor[item.label],
            })) || []
          }
        />

        <DonutChart
          size={140}
          thickness={20}
          chartLabel="Газ"
          paddingAngle={4}
          data={
            transformed.gas.map((item) => ({
              name: RingProgressCountName[item.label],
              value: item.count,
              color: RingProgressColor[item.label],
            })) || []
          }
        />

        <DonutChart
          size={140}
          chartLabel="Теплоэнергия"
          paddingAngle={4}
          thickness={20}
          data={
            transformed.warm.map((item) => ({
              name: RingProgressCountName[item.label],
              value: item.count,
              color: RingProgressColor[item.label],
            })) || []
          }
        />
      </Stack>
    </Card>
  );
};
