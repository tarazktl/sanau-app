"use client";

import { getServiceStatus } from "@/entities/service/api/service-api";
import { TReactFC, useCreateQueryParam } from "@/shared";
import { Loader, Tabs, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { meterTypeTabOptions } from "./lib/meter-type-tab-options";
import { match } from "ts-pattern";

interface MeterTypeTabsProps {
  path: string;
}

export const MeterTypeTabs: TReactFC<MeterTypeTabsProps> = ({ path }) => {
  const router = useRouter();
  const { meterType } = useParams();

  const { data: serviceData, isLoading } = useQuery({
    queryKey: ["service-status"],
    queryFn: getServiceStatus,
  });

  const viewedTabs = serviceData?.filter((item) => item.active === true);

  const setQueryParamValue = (meterType: string) => {
    router.push(`/${path}/${meterType}`);
    //deleteQueryParam(["page", "searchText", "searchField", "selectedMeter"]);
  };

  return (
    <Tabs
      mb="md"
      value={meterType as string}
      onChange={(meterType) => meterType && setQueryParamValue(meterType)}
    >
      {match(isLoading)
        .with(true, () => (
          <Tabs.Tab
            leftSection={<Loader size="xs" />}
            disabled
            value={"loading"}
          >
            <Text size="smx">Загрузка статусов услуг</Text>
          </Tabs.Tab>
        ))
        .otherwise(() => (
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
        ))}
    </Tabs>
  );
};
