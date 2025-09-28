import { IconDown, IconUp, TReactFC } from "@/shared";
import { PERIOD_TYPE } from "@/shared/constants/url-query/analytic-query";
import { Tooltip } from "@mantine/core";
import { Group } from "@mantine/core";
import { Stack, Text } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";

interface IMinMaxProps {
  date: string;
  diff: number;
  title: string;
  percentageDirection: "up" | "down";
  percentage: number;
  isBorder: boolean;
}

export const MinMax: TReactFC<IMinMaxProps> = ({
  date,
  diff,
  title,
  percentageDirection,
  percentage,
  isBorder,
}) => {
  const { meterType } = useParams();

  const isMobile = useMediaQuery("(max-width: 768px)");

  const [periodType] = useQueryState(PERIOD_TYPE, {
    defaultValue: "week",
  });

  const tooltipTitle = () => {
    let dayPost;

    if (periodType === "day") {
      dayPost = "по сравнению со вчерашним днем";
    }
    if (periodType === "week") {
      dayPost = "по сравнению с прошлой неделей";
    }
    if (periodType === "month") {
      dayPost = "по сравнению с прошлым месяцем";
    }

    if (percentage === 0) {
      return "Стабильно" + " " + dayPost;
    } else if (percentageDirection === "up") {
      return "Увеличение на " + percentage + "%" + " " + dayPost;
    } else {
      return "Уменьшение на " + percentage + "%" + " " + dayPost;
    }
  };

  return (
    <Stack
      gap={0}
      style={{
        borderRightWidth: isMobile ? 0 : isBorder ? 1 : 0,
        borderRightStyle: isBorder ? "dashed" : "none",
        borderRightColor: isMobile ? 'none' : isBorder ? "#D9DEF1" : "transparent",
        paddingRight: isMobile ? 0 : isBorder ? 15 : 0,
        borderBottomWidth: isMobile ? 1 : 0,
        borderBottomStyle: isMobile ? "dashed" : "none",
        borderBottomColor: isMobile ? "#D9DEF1" : "transparent",
        paddingBottom: isMobile ? 15 : 0,
      }}
    >
      <Group gap={13} mb={13} justify="space-between">
        <Text fz={14} c="#7D7D7D">
          {title}
        </Text>

        <Tooltip label={tooltipTitle()}>
          <Group
            gap={2}
            miw={70}
            style={{
              borderRadius: 50,
              fontSize: 12,
              padding: "3px 5px",
              textAlign: "center",
              justifyContent: "center",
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
        </Tooltip>
      </Group>
      <Text mb={9} c="#1A2B88" fw={700} fz={22}>
        {diff} {meterType === "gas" || meterType === "water" ? "м³" : "кВт"}
      </Text>
      <Text fz={12}>{date}</Text>
    </Stack>
  );
};
