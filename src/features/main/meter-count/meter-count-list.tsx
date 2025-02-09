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

  return (
    <>
      <Grid columns={12} gutter="md">
        <Grid.Col span={8}>
          <Grid columns={4}>
            {meterData?.totalCount
              .filter((item) =>
                serviceData?.some((service) => service.type === item.commonType)
              )
              .map((item, index) => {
                return (
                  <Grid.Col span={2} key={`${item.commonType}-${index}`}>
                    <MeterCountCard
                      {...item}
                      isActive={
                        serviceData?.find(
                          (service) => service.type === item.commonType
                        )?.active ?? false
                      }
                    />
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
