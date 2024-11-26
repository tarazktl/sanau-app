"use client";

import { getServiceStatus } from "@/entities/service/api/service-api";
import { TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { ServiceButton } from "./ui/service-button";
import { Grid } from "@mantine/core";

export const ServiceButtons: TReactFC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["service-status"],
    queryFn: getServiceStatus,
  });

  return (
    <div>
      <Grid columns={15}>
        {data?.map((service) => (
          <Grid.Col key={service.id + service.name} span={3}>
            <ServiceButton service={service} />
          </Grid.Col>
        ))}
      </Grid>
    </div>
  );
};
