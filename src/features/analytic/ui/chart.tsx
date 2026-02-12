import { TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { GROUP_ID } from "@/shared/constants/url-query/analytic-query";
import { GROUP_BY } from "@/shared/constants/url-query/analytic-query";
import { useQueryState } from "nuqs";
import { PERIOD_TYPE } from "@/shared/constants/url-query/analytic-query";
import { useParams } from "next/navigation";
import { getChart } from "@/entities/analytics/api/analytic-api";
import dayjs from "dayjs";
import { Group, Paper, Skeleton, Stack, Text, ThemeIcon } from "@mantine/core";
import { AreaChart } from "@mantine/charts";
import { IconChartLine } from "@tabler/icons-react";
import { motion } from "framer-motion";

export const Chart: TReactFC = () => {
  const { meterType } = useParams();
  const [periodType] = useQueryState(PERIOD_TYPE, {
    defaultValue: "week",
  });
  const [groupBy] = useQueryState(GROUP_BY, {
    defaultValue: "meter",
  });

  const [groupId] = useQueryState(GROUP_ID, {
    defaultValue: "all",
  });

  const { data: analyticData, isLoading } = useQuery({
    queryKey: ["analyticData", meterType, periodType, groupBy, groupId],
    queryFn: () =>
      getChart({
        type: meterType as string,
        periodType,
        ...(groupBy === "group" ? { groupId } : {}),
      }),
    enabled: !!meterType,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
    <Paper
      style={{
        padding: "24px",
        borderRadius: 16,
        background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(249,250,251,0.95) 100%)',
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: '1px solid var(--mantine-color-gray-2)',
      }}
    >
      <Group gap="sm" mb={20}>
        <ThemeIcon
          variant="gradient"
          gradient={{ from: '#4facfe', to: '#00f2fe' }}
          size={40}
          radius="md"
        >
          <IconChartLine size={22} />
        </ThemeIcon>
        <div>
          <Text c="gray.9" fz={18} fw={700}>
            {meterType === "gas" || meterType === "water"
              ? "График суммарного потребления за период"
              : "Расход активной энергии +"}
          </Text>
          <Text fz={12} c="dimmed">
            Динамика изменений
          </Text>
        </div>
      </Group>

      {isLoading ? (
        <Stack gap="xs">
          <Skeleton height={300} radius="md" />
          <Skeleton height={16} width="30%" />
        </Stack>
      ) : (
        <AreaChart
          h={300}
          data={
            analyticData?.data
              ? analyticData.data.map((item) => ({
                  ...item,
                  date: dayjs(item.date).format("DD.MM.YYYY"),
                }))
              : []
          }
          dataKey="date"
          series={[
            {
              name: "total",
              color: "rgba(102, 126, 234, 0.8)",
              label: "Расход",
            },
          ]}
          curveType="monotone"
          withGradient
          gridAxis="xy"
          withLegend
          legendProps={{
            verticalAlign: 'top',
            height: 50,
          }}
          fillOpacity={0.2}
          strokeWidth={2}
        />
      )}
    </Paper>
    </motion.div>
  );
};
