import { TReactFC } from "@/shared";
import { GasMeterIcon } from "@/shared/components/icons/GasMeterIcon";
import { PowerMeterIcon } from "@/shared/components/icons/PowerMeterIcon";
import { WarmMeterIcon } from "@/shared/components/icons/WarmMeterIcon";
import { WaterMeterIcon } from "@/shared/components/icons/WaterMeterIcon";
import { Group } from "@mantine/core";
import { Divider } from "@mantine/core";
import { Card, Text } from "@mantine/core";
import { Stack } from "@mantine/core";
import { JSX } from "react";

type IPowerCardItemProps = {
  active: number;
  inactive: number;
  deleted: number;
  commonType: string;
  total: number;
};

const name = {
  electric: "ПУ Электроэнергии",
  water: "ПУ Воды",
  gas: "ПУ Газа",
  warm: "ПУ Тепла",
} as Record<string, string>;

const icon = {
  electric: <PowerMeterIcon />,
  water: <WaterMeterIcon />,
  gas: <GasMeterIcon />,
  warm: <WarmMeterIcon />,
} as Record<string, JSX.Element>;

export const MeterCountCard: TReactFC<IPowerCardItemProps> = ({
  active,
  inactive,
  deleted,
  commonType,
  total,
}) => {
  return (
    <Card
      style={{
        boxShadow: "0px 0px 10px 0px rgba(0,0,0,0.1)",
      }}
    >
      <Stack align="center">
        {icon[commonType]}
        <Text>{name[commonType]}</Text>
        <Text fw={500}>{total}</Text>
      </Stack>
      <Divider mb={10} mt={10} />
      <Stack>
        <Group justify="space-between">
          <Text fz="sm">Активные</Text>
          <Text fz="sm" c={"green"}>
            {active}
          </Text>
        </Group>
        <Group justify="space-between">
          <Text fz="sm">Неактивные</Text>
          <Text fz="sm" c={"gray"}>
            {inactive}
          </Text>
        </Group>
        <Group justify="space-between">
          <Text fz="sm">Заблокированные</Text>
          <Text fz="sm" c={"red"}>
            {deleted}
          </Text>
        </Group>
      </Stack>
    </Card>
  );
};
