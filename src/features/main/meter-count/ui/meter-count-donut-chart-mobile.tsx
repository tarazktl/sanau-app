import { IMetersDashboardInfo } from "@/entities/service/types/main-counts";
import { TReactFC } from "@/shared";
import { DonutChart } from "@mantine/charts";
import { Card, Divider, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import { useMemo } from "react";

const RingProgressColor: Record<"active" | "inactive" | "deleted", string> = {
  active: "green",
  inactive: "orange",
  deleted: "gray.3",
};

const RUS_LABEL: Record<"electric" | "water" | "gas" | "warm", string> = {
  electric: "Электроэнергия",
  water: "Вода",
  gas: "Газ",
  warm: "Теплоэнергия",
};

const RUS_STATUS: Record<"active" | "inactive" | "deleted", string> = {
  active: "Активные",
  inactive: "Неактивные",
  deleted: "Заблокированные",
};

type Slice = { name: string; value: number; color: string };

export const MeterCountDonutChartMobile: TReactFC<IMetersDashboardInfo> = ({
  total,
  totalCount,
}) => {
  const transformed = useMemo(() => {
    // { electric: [{label:'active',count:N}, ...], water: [...], ... }
    return totalCount.reduce<Record<string, { label: any; count: number }[]>>(
      (acc, item) => {
        const { commonType, total: _t, ...rest } = item;
        acc[commonType] = Object.entries(rest)
          .filter(([k]) => k !== "total")
          .map(([label, count]) => ({ label, count: Number(count) || 0 }));
        return acc;
      },
      {}
    );
  }, [totalCount]);

  const chartsOrder: Array<"electric" | "water" | "gas" | "warm"> = [
    "electric",
    "water",
    "gas",
    "warm",
  ];

  const toSlices = (key: "electric" | "water" | "gas" | "warm"): Slice[] =>
    (transformed[key] ?? [])
      .filter((it) => ["active", "inactive", "deleted"].includes(it.label))
      .map((it) => ({
        name: RUS_STATUS[it.label as keyof typeof RUS_STATUS],
        value: it.count,
        color: RingProgressColor[it.label as keyof typeof RingProgressColor],
      }));

  return (
    <Card
      h="100%"
      radius="lg"
      p={{ base: "sm", sm: "md" }}
      withBorder
      style={{ boxShadow: "0px 0px 10px 0px rgba(0,0,0,0.06)" }}
    >
      <Stack gap={8}>
        <Group justify="space-between">
          <Text fz={{ base: "sm", sm: "md" }}>Общее количество ПУ</Text>
          <Text fw={700} fz={{ base: "md", sm: "lg" }}>
            {total}
          </Text>
        </Group>

        <Divider my={{ base: 8, sm: 10 }} />

        {/* На мобильных — 2 пончика в строке; на md — один в столбик */}
        <SimpleGrid
          cols={{ base: 2, sm: 2, md: 1 }}
          spacing={{ base: "sm", sm: "md" }}
        >
          {chartsOrder.map((key) => {
            const slices = toSlices(key);
            const sum = slices.reduce((s, x) => s + x.value, 0);
            // если данных нет, не рисуем пустой пончик
            if (sum === 0) return null;

            return (
              <Stack
                key={key}
                gap={6}
                align="center"
                style={{ minWidth: 0 }}
                // чтобы пончик не «прыгали» при разных размерах
              >
                <DonutChart
                  // компактный размер на мобилке
                  size={120}
                  thickness={18}
                  paddingAngle={4}
                  chartLabel={RUS_LABEL[key]}
                  data={slices}
                />
                <Text fz="xs" c="dimmed">
                  {RUS_LABEL[key]}
                </Text>
              </Stack>
            );
          })}
        </SimpleGrid>
      </Stack>
    </Card>
  );
};
