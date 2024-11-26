import { IconDown } from "@/shared/components/icons";
import { IconUp } from "@/shared/components/icons";
import { TReactFC } from "@/shared/types";
import { Box, Group, Image, Stack, Text } from "@mantine/core";
import imageSrc from "../../../../public/images/chart.png";
import NextImage from "next/image";

interface IMinMaxProps {
  meterName: string;
  meterType: string;
  percentageDirection: "up" | "down";
  title: string;
  percentage: number;
}

export const MeterMinMax: TReactFC<IMinMaxProps> = ({
  meterName,
  meterType,
  percentageDirection,
  title,
  percentage,
}) => {
  return (
    <Box
      bg={
        percentageDirection === "up" && percentage !== 0 ? "#FFE5E5" : "#E6F2E5"
      }
      p={12}
      style={{
        borderRadius: 20,
        padding: "30px 20px 30px 20px",
        boxShadow: "0px 5px 20px 0px #0000000D",
        cursor: "pointer",
      }}
    >
      <Text fz={14} c="#7C8FAC" mb={13}>
        {title}
      </Text>
      <Group justify="space-between" align="start">
        <Stack gap={8}>
          <Text fz={18} c="#2A3547" fw={700}>
            {meterName}
          </Text>
          <Group gap={4}>
            {percentageDirection === "up" && percentage !== 0 ? (
              <IconUp />
            ) : (
              <IconDown />
            )}
            <Text fz={12} c="#7C8FAC">
              {meterType.toUpperCase()}
            </Text>
          </Group>
        </Stack>
        <Image
          component={NextImage}
          src={imageSrc}
          width={110}
          height={47}
          alt="chart"
        />
      </Group>
    </Box>
  );
};
