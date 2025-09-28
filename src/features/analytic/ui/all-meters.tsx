import { getAllMeters } from "@/entities/analytics/api/analytic-api";
import { TReactFC } from "@/shared";
import {
  ALL_METERS_SELECT_VALUE,
  GROUP_BY,
  GROUP_ID,
  PERIOD_TYPE,
} from "@/shared/constants/url-query/analytic-query";
import { DonutChart, PieChart } from "@mantine/charts";
import {
  Box,
  Grid,
  Group,
  Select,
  Paper,
  Text,
  Divider,
  Stack,
  Progress,
  Tooltip,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useState } from "react";

const paperSelectItems = [
  {
    label: "Кол-во",
    value: "count",
  },
  {
    label: "Процент",
    value: "percentage",
  },
];

const meterSelectItems = [
  {
    value: "all",
    label: "Все",
  },
  {
    value: "received",
    label: "Считанные",
  },
  {
    value: "notReceived",
    label: "Не считанные",
  },
];

const RingProgressColor: Record<string, string> = {
  received: "#47B81F",
  notReceived: "#FF705D",
};

export const AllMeters: TReactFC = () => {
  const { meterType } = useParams();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [paperSelectValue, setPaperSelectValue] = useState<string>("count");
  const [meterSelectValue, setMeterSelectValue] = useState<string>("all");

  const [periodType] = useQueryState(PERIOD_TYPE, {
    defaultValue: "week",
  });
  const [groupBy] = useQueryState(GROUP_BY, {
    defaultValue: "meter",
  });

  const [groupId] = useQueryState(GROUP_ID, {
    defaultValue: "all",
  });

  const { data: allMeters } = useQuery({
    queryKey: ["allMeters", meterType, periodType, groupBy, groupId],
    queryFn: () =>
      getAllMeters({
        type: meterType as string,
        periodType,
        ...(groupBy === "group" ? { groupId } : {}),
      }),
  });

  const pieData = [
    {
      name: "Получено",
      value: allMeters?.received ?? 0,
      color: RingProgressColor.received,
    },
    {
      name: "Не получено",
      value: allMeters?.notReceived ?? 0,
      color: RingProgressColor.notReceived,
    },
  ];

  return (
    <Grid columns={12} mb={15}>
      <Grid.Col span={{
        base: 12,
        md: 4,
        lg: 4,
        xl: 4,
      }}>
        <Paper
          style={{
            borderRadius: 20,
            padding: "20px 20px 25px 20px",
            boxShadow: "0px 5px 20px 0px #0000000D",
            height: "100%",
            position: "relative",
          }}
          bg={"#fff"}
        >
          <Group mb={10} justify="space-between">
            <Text c="#2A3547" fz={18} fw={700}>
              {meterType === "gas" || meterType === "water"
                ? " Кол-во приборов"
                : "Кол-во счетчиков"}
            </Text>
            <Select
              size="xs"
              maw={100}
              data={paperSelectItems}
              value={paperSelectValue}
              onChange={(value) => value && setPaperSelectValue(value)}
            />
          </Group>
          <Group justify="space-between">
            <Group gap={4}>
              <Box
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 20,
                  backgroundColor: RingProgressColor.received,
                }}
              />

              <Text fz={12} c="#7C8FAC">
                {meterType === "gas" || meterType === "water"
                  ? "В сети"
                  : "Считанные"}
              </Text>
            </Group>
            <Group gap={4}>
              <Box
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 20,
                  backgroundColor: RingProgressColor.notReceived,
                }}
              />

              <Text fz={12} c="#7C8FAC">
                {meterType === "gas" || meterType === "water"
                  ? "Не в сети"
                  : "Не считанные"}
              </Text>
            </Group>
          </Group>
          <Text
            style={{
              position: "absolute",
              top: "54%",
              left: "50%",
              transform: "translate(-46%, -50%)",
            }}
          >
            {allMeters?.total}
          </Text>
          <Stack
            align="center"
            justify="center"
            style={{ marginTop: 38, marginBottom: 30 }}
          >
            <DonutChart size={160} thickness={20} data={pieData} />
          </Stack>

          <Divider mb={10} />
          <Group justify="space-between">
            <Group gap={4}>
              <Box
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 20,
                  backgroundColor: RingProgressColor.received,
                }}
              />

              <Text fz={12} c="#7C8FAC">
                {paperSelectValue === "percentage"
                  ? `${allMeters?.percentageReceived}%`
                  : allMeters?.received}
              </Text>
            </Group>
            <Group gap={4}>
              <Box
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 20,
                  backgroundColor: RingProgressColor.notReceived,
                }}
              />

              <Text fz={12} c="#7C8FAC">
                {paperSelectValue === "percentage"
                  ? `${allMeters?.percentageNotReceived}%`
                  : allMeters?.notReceived}
              </Text>
            </Group>
          </Group>
        </Paper>
      </Grid.Col>
      <Grid.Col span={{
        base: 12,
        md: 8,
        lg: 8,
        xl: 8,
      }}>
        <Paper
          style={{
            borderRadius: 20,
            padding: "20px 20px 25px 20px",
            boxShadow: "0px 5px 20px 0px #0000000D",
            height: "100%",
            position: "relative",
          }}
          bg={"#fff"}
        >
          <Group mb={13} justify="space-between">
            <Text c="#2A3547" fz={18} fw={700}>
              Приборы учета
            </Text>
            <Select
              size="xs"
              maw={130}
              data={meterSelectItems}
              value={meterSelectValue}
              onChange={(value) => value && setMeterSelectValue(value)}
            />
          </Group>

          <Text c="#7C8FAC" fz={12} mb={15}>
            Все приборы учета
          </Text>
          <Stack gap={10}>
            {allMeters?.meterTypes.map((meterType) => (
              <Grid columns={15} key={meterType.meterType}>
                <Grid.Col
                  span={3}
                  style={{
                    alignSelf: "center",
                  }}
                >
                  <Text fz={14} c="#838383">
                    {meterType.meterType.toUpperCase()}
                  </Text>
                </Grid.Col>
                <Grid.Col
                  span={10}
                  style={{
                    alignSelf: "center",
                  }}
                >
                  <Progress.Root size={15} style={{ cursor: "pointer" }}>
                    {(meterSelectValue === "all"
                      ? [
                          {
                            value: (meterType.received * 100) / meterType.total,
                            color: RingProgressColor.received,
                            label: `${meterType.received}`,
                            tooltip: `Получено: ${meterType.received}`,
                          },
                          {
                            value:
                              (meterType.notReceived * 100) / meterType.total,
                            color: RingProgressColor.notReceived,
                            label: `${meterType.notReceived}`,
                            tooltip: `Не получено: ${meterType.notReceived}`,
                          },
                        ]
                      : meterSelectValue === "received"
                      ? [
                          {
                            value: (meterType.received * 100) / meterType.total,
                            color: RingProgressColor.received,
                            label: `${meterType.received}`,
                            tooltip: `Получено: ${meterType.received}`,
                          },
                        ]
                      : [
                          {
                            value:
                              (meterType.notReceived * 100) / meterType.total,
                            color: RingProgressColor.notReceived,
                            label: `${meterType.notReceived}`,
                            tooltip: `Не получено: ${meterType.notReceived}`,
                          },
                        ]
                    ).map((section, index) => (
                      <Tooltip key={index} label={section.tooltip}>
                        <Progress.Section
                          value={section.value}
                          color={section.color}
                        >
                          <Progress.Label>{section.label}</Progress.Label>
                        </Progress.Section>
                      </Tooltip>
                    ))}
                  </Progress.Root>
                </Grid.Col>
                <Grid.Col
                  span={2}
                  style={{
                    alignSelf: "center",
                  }}
                >
                  <Text fz={14} c="#838389" fw={600}>
                    {meterSelectValue === "all"
                      ? meterType.total
                      : meterSelectValue === "received"
                      ? meterType.received
                      : meterType.notReceived}
                  </Text>
                </Grid.Col>
              </Grid>
            ))}
          </Stack>
        </Paper>
      </Grid.Col>
    </Grid>
  );
};
