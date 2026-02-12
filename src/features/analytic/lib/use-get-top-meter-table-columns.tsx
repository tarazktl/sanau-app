import { IAnalyticsTopMetersData } from "@/entities/analytics/types";
import { Badge, Group, Text } from "@mantine/core";
import { useParams } from "next/navigation";
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";

export const useGetTopMeterTableColumns = () => {
  const { meterType } = useParams();
  const columns = [
    {
      accessor: "meterName",
      title: "Наименование",
      render: (record: IAnalyticsTopMetersData) => {
        const { percentageDirection, percentage } = record.percentageInfo;
        const isIncrease = percentageDirection === "up" && percentage !== 0;

        return (
          <Group gap={8} wrap="nowrap">
            <Text fw={600} c="gray.8" size="sm" style={{ flex: 1, minWidth: 0 }}>
              {record.meterName}
            </Text>
            <Badge
              variant="light"
              color={isIncrease ? "red" : "green"}
              size="sm"
              radius="md"
              leftSection={
                isIncrease ? (
                  <IconTrendingUp size={10} />
                ) : (
                  <IconTrendingDown size={10} />
                )
              }
              style={{ flexShrink: 0 }}
            >
              {percentage !== 0 ? `${percentage}%` : "0%"}
            </Badge>
          </Group>
        );
      },
    },
    {
      accessor: "total",
      title:
        meterType === "gas" || meterType === "water"
          ? "Потребление, м³"
          : "Расход, кВт",
      render: (record: IAnalyticsTopMetersData) => {
        return (
          <Text fw={600} c="blue.7" size="sm">
            {record.total.toLocaleString()}
          </Text>
        );
      },
    },

    {
      accessor: "meterType",
      title: "Тип",
      render: (record: IAnalyticsTopMetersData) => {
        return (
          <Badge variant="light" color="gray" size="md" radius="sm">
            {record.meterType.toUpperCase()}
          </Badge>
        );
      },
    },
    {
      accessor: "groupName",
      title: "Группа",
      render: (record: IAnalyticsTopMetersData) => {
        return (
          <Text size="sm" c="dimmed">
            {record.groupName}
          </Text>
        );
      },
    },
  ];

  return columns;
};
