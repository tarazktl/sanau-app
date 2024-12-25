"use client";

import {
  getRelayHistory,
  getRelayDeviceTypes,
} from "@/entities/relay-history/api/relay-history-api";
import { StyledDataTable, TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useDefaultColumns } from "../lib/use-default-columns";
import { openAppModal } from "@/features/modal/open-app-modal";
import { Group, Button, Select } from "@mantine/core";
import { useState } from "react";

export const RelayHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const { data: relayHistory, isLoading } = useQuery({
    queryKey: ["relay-history"],
    queryFn: getRelayHistory,
  });

  const { data: deviceTypes = [], isLoading: isDeviceTypesLoading } = useQuery({
    queryKey: ["relay-device-types"],
    queryFn: getRelayDeviceTypes,
  });

  const [selectedDeviceType, setSelectedDeviceType] = useState<string | null>(
    null
  );

  const handleRowClick = (record: any) => {
    openAppModal("modal-id-relay-history", {
      title: "История реле",
      innerProps: { formProps: { relayId: record?.record?.id } },
    });
  };

  const key = "dynamic-relay-columns";

  return (
    <>
      <Group mb="md" justify="apart" wrap="nowrap">
        <Select
          w={"100%"}
          value={selectedDeviceType}
          onChange={(value) => setSelectedDeviceType(value)}
          data={deviceTypes.map((item) => ({
            value: item.deviceType,
            label: item.name,
          }))}
          placeholder="Выберите тип устройства"
          disabled={isDeviceTypesLoading}
        />
        <Group wrap="nowrap">
          <Button>Скачать шаблон</Button>
          <Button>Загрузить</Button>
        </Group>
      </Group>

      <StyledDataTable
        columns={columns}
        records={relayHistory ?? []}
        borderRadius="xs"
        style={{
          height: "calc(100vh - 290px)",
        }}
        withBorder
        recordsPerPage={10}
        fetching={isLoading}
        highlightOnHover
        storeColumnsKey={key}
        onRowClick={handleRowClick}
      />
    </>
  );
};
