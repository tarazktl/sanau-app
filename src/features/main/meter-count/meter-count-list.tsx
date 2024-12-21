"use client";

import {
  getMetersCount,
  getServiceStatus,
} from "@/entities/service/api/service-api";
import { TReactFC } from "@/shared";
import { Grid } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { MeterCountCard } from "./ui/meter-count-card";
import { MeterCountDonutChart } from "./ui/meter-count-donut-chart";

export const MeterCountList: TReactFC = () => {
  const { data: meterData } = useQuery({
    queryKey: ["meter-count"],
    queryFn: getMetersCount,
  });

  const { data: serviceData } = useQuery({
    queryKey: ["service-status"],
    queryFn: getServiceStatus,
  });

  const viewedServices = serviceData?.filter((item) => item.active === true);

  return (
    <>
      <Grid columns={12} gutter="md">
        <Grid.Col span={8}>
          <Grid columns={4}>
            {meterData?.totalCount
              .filter((item) =>
                viewedServices?.some(
                  (service) => service.type === item.commonType
                )
              )
              .map((item, index) => {
                return (
                  <Grid.Col span={2} key={`${item.commonType}-${index}`}>
                    <MeterCountCard {...item} />
                  </Grid.Col>
                );
              })}
          </Grid>
        </Grid.Col>
        <Grid.Col span={4}>
          {meterData && meterData.totalCount.length > 0 && (
            <MeterCountDonutChart {...meterData} />
          )}
        </Grid.Col>
      </Grid>
    </>
  );
};
