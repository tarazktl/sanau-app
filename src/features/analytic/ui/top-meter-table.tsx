import { StyledDataTable, TReactFC } from "@/shared";
import { useGetTopMeterTableColumns } from "../lib/use-get-top-meter-table-columns";
import { Box, Text } from "@mantine/core";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getTopMeters } from "@/entities/analytics/api/analytic-api";
import { GROUP_ID } from "@/shared/constants/url-query/analytic-query";
import { GROUP_BY } from "@/shared/constants/url-query/analytic-query";
import { useQueryState } from "nuqs";
import { PERIOD_TYPE } from "@/shared/constants/url-query/analytic-query";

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
    queryKey: ["top-meters", meterType, periodType, groupBy, groupId],
    queryFn: () =>
      getTopMeters({
        type: meterType as string,
        periodType,
        ...(groupBy === "group" ? { groupId } : {}),
      }),
  });

  return (
    <Box
      style={{
        borderRadius: 20,
        padding: "17px 20px 35px 20px",
        boxShadow: "0px 5px 20px 0px #0000000D",
        height: "100%",
      }}
      bg={"#fff"}
    >
      <Text c="#2A3547" fz={18} fw={700} mb={10}>
        {meterType === "gas" || meterType === "water"
          ? "Приборы с наибольшим потреблением"
          : "Топ счетчики"}
      </Text>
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
    </Box>
  );
};
