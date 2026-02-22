import { StyledDataTable, TReactFC } from "@/shared";
import { useGetTopMeterTableColumns } from "../lib/use-get-top-meter-table-columns";
import { Group, Paper, Text, ThemeIcon } from "@mantine/core";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getTopMeters } from "@/entities/analytics/api/analytic-api";
import { GROUP_ID } from "@/shared/constants/url-query/analytic-query";
import { GROUP_BY } from "@/shared/constants/url-query/analytic-query";
import { useQueryState } from "nuqs";
import { PERIOD_TYPE } from "@/shared/constants/url-query/analytic-query";
import { IconChartBar } from "@tabler/icons-react";
import { motion } from "framer-motion";

export const TopMeterTable: TReactFC = () => {
  const columns = useGetTopMeterTableColumns();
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

  const { data: topMeters, isLoading } = useQuery({
    queryKey: ["top-meter-table-analytic-data", meterType, periodType, groupBy, groupId],
    queryFn: () =>
      getTopMeters({
        type: meterType as string,
        periodType,
        ...(groupBy === "group" ? { groupId } : {}),
      }),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
    <Paper
      style={{
        borderRadius: 16,
        padding: "20px",
        background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(249,250,251,0.95) 100%)',
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: '1px solid var(--mantine-color-gray-2)',
        height: "100%",
      }}
    >
      <Group gap="sm" mb={16}>
        <ThemeIcon
          variant="gradient"
          gradient={{ from: '#667eea', to: '#764ba2' }}
          size={40}
          radius="md"
        >
          <IconChartBar size={22} />
        </ThemeIcon>
        <div>
          <Text c="gray.9" fz={18} fw={700}>
            {meterType === "gas" || meterType === "water"
              ? "Приборы с наибольшим потреблением"
              : "Топ счетчики"}
          </Text>
          <Text fz={12} c="dimmed">
            Рейтинг по потреблению
          </Text>
        </div>
      </Group>
      <StyledDataTable
        columns={columns}
        records={topMeters?.data}
        fetching={isLoading}
        highlightOnHover
        minHeight={100}
        style={{
          height: 270,
        }}
        noRecordsText="Нет данных"
        borderRadius="md"
        withBorder={false}
      />
    </Paper>
    </motion.div>
  );
};
