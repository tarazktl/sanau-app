import { TMeterType } from "@/shared";
import { Center } from "@mantine/core";
import {
  IconChartBar,
  IconChartLine,
  IconChartPie3,
} from "@tabler/icons-react";
import { useParams } from "next/navigation";

export const useSegmentOptions = () => {
  const { meterType } = useParams() as { meterType: TMeterType };

  const baseChartOptions = [
    {
      value: "barChart",
      label: (
        <Center>
          <IconChartBar size="1rem" />
        </Center>
      ),
    },
    {
      value: "lineChart",
      label: (
        <Center>
          <IconChartLine size="1rem" />
        </Center>
      ),
    },
  ];

  if (meterType === "electric") {
    return [
      ...baseChartOptions,
      {
        value: "vectorChart",
        label: (
          <Center>
            <IconChartPie3 size="1rem" />
          </Center>
        ),
      },
    ];
  }

  return baseChartOptions;
};
