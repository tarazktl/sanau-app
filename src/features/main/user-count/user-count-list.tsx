"use client";

import { getUsersCount } from "@/entities/service/api/service-api";
import { TReactFC } from "@/shared/types/react";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { UserCountCard } from "./ui/user-count-card";
import { Grid } from "@mantine/core";

export const UserCountList: TReactFC = () => {
  const { data: userData } = useQuery({
    queryKey: ["user-count"],
    queryFn: getUsersCount,
  });

  const userCount = useMemo(() => {
    return (
      userData?.map((obj: any) => {
        const totalCount = [];

        for (const key in obj) {
          if (
            key === "active" ||
            key === "blocked" ||
            key === "deactivated" ||
            key === "nonActive"
          ) {
            const type = key.replace(/Percent$/, "");
            totalCount.push({ count: obj[key], title: key, type });
          }
        }

        return {
          role: obj.role,
          totalCount,
          active: obj.active,
          total: obj.total,
          nonActive: obj.nonActive,
          deactivated: obj.deactivated,
          blocked: obj.blocked,
        };
      }) || []
    );
  }, [userData]);

  return (
    <Grid columns={12}>
      {userCount.map((item, index) => {
        return (
          <Grid.Col span={{
            base: 12,
            sm: 6,
            md: 6,
            lg: 6,
            xl: 6,
            
          }} key={index}>
            <UserCountCard {...item} />
          </Grid.Col>
        );
      })}
    </Grid>
  );
};
