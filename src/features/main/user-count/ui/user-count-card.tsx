import { IUserDashboardInfo } from "@/entities/service/types/main-counts";
import { TReactFC } from "@/shared/types/react";
import { DonutChart } from "@mantine/charts";
import {
  Box,
  Stack,
  Group,
  Progress,
  ColorSwatch,
  Text,
  Grid,
  Title,
  Space,
} from "@mantine/core";
const RingProgressTitle: any = {
  ROLE_USER: "Физические лица",
  ROLE_OPERATOR: "Операторы",
  ROLE_ADMIN: "Юридические лица",
  ROLE_LEGAL: "Сотрудники юр.лиц",
};
export const UserCountCard: TReactFC<{
  role: any;
  totalCount: {
    count: any;
    title: string;
    type: string;
  }[];
  active: any;
  total: any;
  nonActive: any;
  deactivated: any;
  blocked: any;
}> = ({ active, blocked, deactivated, nonActive, role, total }) => {
  return (
    <Box
      p={"md"}
      style={{
        backgroundColor: "#effeff",
        borderRadius: "10px",
        boxShadow: "0px 0px 10px 0px rgba(0,0,0,0.1)",
      }}
    >
      <Stack>
        <Grid>
          <Grid.Col span={6}>
            <Space h={"xl"} />
            <Stack>
              <Title ml={"xl"} order={2}>
                {RingProgressTitle[role]}{" "}
              </Title>
              <Box ml={"xl"}>
                <Title order={3}> Количество </Title>
                <Text> {total} </Text>
              </Box>
            </Stack>
          </Grid.Col>
          <Grid.Col span={6}>
            <DonutChart
              data={[
                { value: active, color: "green", name: "Активные" },
                {
                  value: nonActive,
                  color: "gray",
                  name: "Неактивные",
                },
                {
                  value: blocked,
                  color: "red",
                  name: "Заблокированные",
                },
                {
                  value: deactivated,
                  color: "blue",
                  name: "Деактивированные",
                },
              ]}
              style={{
                width: "100%",
                height: "100%",
              }}
            />
          </Grid.Col>
        </Grid>
        <Grid>
          <Grid.Col span={3}>
            <Stack align={"center"}>
              <Text fz="sm" c={"gray"}>
                {" "}
                Активные{" "}
              </Text>
              <Group>
                <ColorSwatch size={14} color="green" />
                <Text fz="md"> {active}</Text>
              </Group>
            </Stack>
          </Grid.Col>
          <Grid.Col span={3}>
            <Stack align={"center"}>
              <Text fz="sm" c={"gray"}>
                {" "}
                Неактивные{" "}
              </Text>
              <Group>
                <ColorSwatch size={14} color="gray" />
                <Text fz="md"> {nonActive} </Text>
              </Group>
            </Stack>
          </Grid.Col>
          <Grid.Col span={3}>
            <Stack align={"center"}>
              <Text fz="sm" c={"gray"}>
                {" "}
                Заблокированные{" "}
              </Text>
              <Group>
                <ColorSwatch size={14} color="red" />
                <Text fz="md"> {blocked} </Text>
              </Group>
            </Stack>
          </Grid.Col>
          <Grid.Col span={3}>
            <Stack align={"center"}>
              <Text fz="sm" c={"gray"}>
                {" "}
                Деактивированные{" "}
              </Text>
              <Group>
                <ColorSwatch size={14} color="blue" />
                <Text fz="md"> {deactivated} </Text>
              </Group>
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
    </Box>
  );
};
