import { Badge, Tooltip } from "@mantine/core";
import { Group } from "@mantine/core";
import { Stack, Text } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react';
import { useQueryState } from "nuqs";
import { motion } from "framer-motion";

import { useParams } from "next/navigation";

import { IconDown, IconUp, TReactFC } from '@/shared';
import { PERIOD_TYPE } from '@/shared/constants/url-query/analytic-query';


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
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
    <Stack
      gap={0}
      style={{
        borderRightWidth: isMobile ? 0 : isBorder ? 1 : 0,
        borderRightStyle: isBorder ? "solid" : "none",
        borderRightColor: isMobile ? 'none' : isBorder ? "var(--mantine-color-gray-2)" : "transparent",
        paddingRight: isMobile ? 0 : isBorder ? 20 : 0,
        borderBottomWidth: isMobile ? 1 : 0,
        borderBottomStyle: isMobile ? "solid" : "none",
        borderBottomColor: isMobile ? "var(--mantine-color-gray-2)" : "transparent",
        paddingBottom: isMobile ? 15 : 0,
      }}
    >
      <Group gap={10} mb={16} justify="space-between" align="flex-start">
        <Text fz={13} c="dimmed" fw={500} tt="uppercase" style={{ letterSpacing: 0.5 }}>
          {title}
        </Text>

        <Tooltip label={tooltipTitle()} withArrow position="top">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Badge
            variant="gradient"
            gradient={
              percentageDirection === "up" && percentage !== 0
                ? { from: "#ff6b6b", to: "#fa5252" }
                : { from: "#51cf66", to: "#37b24d" }
            }
            size="md"
            radius="md"
            leftSection={
              percentageDirection === "up" && percentage !== 0 ? (
								<IconTrendingUp size={20} />
              ) : (
								<IconTrendingDown size={20} />
              )
            }
            style={{ cursor: "pointer" }}
          >
            {percentage !== 0 ? percentage : "0"}%
          </Badge>
          </motion.div>
        </Tooltip>
      </Group>
      <Text mb={8} c="gray.9" fw={700} fz={28} style={{ lineHeight: 1.2 }}>
        {diff.toLocaleString()} {meterType === "gas" || meterType === "water" ? "м³" : "кВт"}
      </Text>
      <Text fz={12} c="dimmed" fw={500}>
        {date}
      </Text>
    </Stack>
    </motion.div>
  );
};
