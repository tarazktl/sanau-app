import { IReadoutMeter } from "@/entities/readout/types";
import { CustomBadge } from "@/shared";

import { Box, Text } from "@mantine/core";
import { DataTableColumn } from "mantine-datatable";

export const useBaseColumns = () => {
  const columns = [
    {
      accessor: "status",
      title: "Статус",
      draggable: true,
      toggleable: true,
      render: ({ isActive }) => {
        return (
          <Box w={100}>
            <CustomBadge
              boxColor={isActive ? "#58A337" : "#FF4243"}
              label={isActive ? "Активен" : "Не активен"}
              color={isActive ? "#CCF4B8" : "#FFE8E4"}
            />
          </Box>
        );
      },
    },

    {
      accessor: "personalAccountNumber",
      title: "Лицевой счет ",

      draggable: true,
      toggleable: true,
      render: (record: IReadoutMeter) => {
        return (
          <Text size="xs">
            {record.personalAccountNumber ? record.personalAccountNumber : "-"}
          </Text>
        );
      },
    },
    {
      accessor: "fullName",
      title: "ФИО контрагента",

      hidden: true,
      draggable: true,
      toggleable: true,
      render: (record: IReadoutMeter) => {
        return <Text size="xs">{record.fullName ? record.fullName : "-"}</Text>;
      },
    },

    {
      accessor: "location",
      title: "Адрес",

      draggable: true,
      toggleable: true,
      render: (record: IReadoutMeter) => {
        return <Text size="xs">{record.location ? record.location : "-"}</Text>;
      },
    },
    {
      accessor: "lastFixDate",
      title: "Посл.активность",

      draggable: true,
      toggleable: true,
      render: (record: IReadoutMeter) => {
        return (
          <Text size="xs">
            {record.lastFixDate ? record.lastFixDate : record.lastTimeConnected}
          </Text>
        );
      },
    },
  ] as DataTableColumn<IReadoutMeter>[];

  return columns;
};
