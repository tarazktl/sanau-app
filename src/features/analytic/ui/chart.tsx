import { TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { GROUP_ID } from "@/shared/constants/url-query/analytic-query";
import { GROUP_BY } from "@/shared/constants/url-query/analytic-query";
import { useQueryState } from "nuqs";
import { PERIOD_TYPE } from "@/shared/constants/url-query/analytic-query";
import { useParams } from "next/navigation";
import { getChart } from "@/entities/analytics/api/analytic-api";
import { useMemo } from "react";
import dayjs from "dayjs";
import { Paper, Text } from "@mantine/core";
import { AreaChart } from "@mantine/charts";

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

  const { data: analyticData } = useQuery({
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
    <Paper
      style={{
        padding: "30px 20px 30px 20px",
        borderRadius: 20,
        boxShadow: "0px 5px 20px 0px #0000000D",
      }}
    >
      <Text mb={10} c="#2A3547" fz={18} fw={700}>
        {meterType === "gas" || meterType === "water"
          ? "График суммарного потребления за период"
          : " Расход активной энергии +"}
      </Text>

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
            color: "#FF705D",
            label: "Расход",
          },
        ]}
        curveType="linear"
      />
    </Paper>
  );
};
