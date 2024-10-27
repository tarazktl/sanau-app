"use client";

import { getServiceStatus } from "@/entities/service/api/service-api";
import { TReactFC, useCreateQueryParam } from "@/shared";
import { Tabs, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { meterTypeTabOptions } from "./lib/meter-type-tab-options";

export const MeterTypeTabs: TReactFC = () => {
  const router = useRouter();
  const { meterType } = useParams();

  const { data: serviceData, isLoading } = useQuery({
    queryKey: ["service-status"],
    queryFn: getServiceStatus,
  });

  const viewedTabs = serviceData?.filter((item) => item.active === true);

  const setQueryParamValue = (meterType: string) => {
    router.push(`/readout/${meterType}`);
    //deleteQueryParam(["page", "searchText", "searchField", "selectedMeter"]);
  };

  return (
    <Tabs
      mb="md"
      value={meterType as string}
      onChange={(meterType) => meterType && setQueryParamValue(meterType)}
    >
      <Tabs.List>
        {viewedTabs?.map((item) => {
          if (item.type === "mobile") {
            return null;
          }

          const { icon, label } = meterTypeTabOptions[item.type];
          return (
            <Tabs.Tab leftSection={icon} key={item.id} value={item.type}>
              <Text size="smx">{label}</Text>
            </Tabs.Tab>
          );
        })}
      </Tabs.List>
    </Tabs>
  );
};
