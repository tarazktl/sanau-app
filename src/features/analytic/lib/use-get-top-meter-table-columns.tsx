import { IAnalyticsTopMetersData } from "@/entities/analytics/types";
import { IconDown } from "@/shared/components/icons";
import { IconUp } from "@/shared/components/icons";
import { Group, Text } from "@mantine/core";
import { useParams } from "next/navigation";

export const useGetTopMeterTableColumns = () => {
  const { meterType } = useParams();
  const columns = [
    {
      accessor: "meterName",
      title: "Наименование",
      render: (record: IAnalyticsTopMetersData) => {
        const { percentageDirection, percentage } = record.percentageInfo;
        return (
          <>
            <Group>
              <Group
                gap={2}
                miw={70}
                justify="space-between"
                style={{
                  borderRadius: 12,
                  padding: "2px 10px",
                  cursor: "pointer",
                }}
                bg={
                  percentageDirection === "up" && percentage !== 0
                    ? "#FFE5E5"
                    : "#E6F2E5"
                }
                color={
                  percentageDirection === "up" && percentage !== 0
                    ? "#FF0000"
                    : "#038100"
                }
              >
                {percentageDirection === "up" && percentage !== 0 ? (
                  <IconUp />
                ) : (
                  <IconDown />
                )}
                {percentage !== 0 ? percentage : "0"}%
              </Group>
              <Text fw={600}>{record.meterName}</Text>
            </Group>
          </>
        );
      },
    },
    {
      accessor: "total",
      title:
        meterType === "gas" || meterType === "water"
          ? "Потребление, м³"
          : "Расход, кВт ",
    },

    {
      accessor: "meterType",
      title: "Тип",
      render: (record: IAnalyticsTopMetersData) => {
        return <Text>{record.meterType.toUpperCase()} </Text>;
      },
    },
    {
      accessor: "groupName",
      title: "Группа",
    },
  ];

  return columns;
};
