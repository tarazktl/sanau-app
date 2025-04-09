import { IGasReadout } from "@/entities/readout/types";
import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";
import { MeterEvent } from "@/entities/meter-event/types/meter-event.type";
import { CustomBadge, formatDateWithTime } from "@/shared";

export const useMeterEventColumn = (): DataTableColumn<MeterEvent>[] => {

  return [
    {
      accessor: "deviceName",
      title: "Имя устройства",
      textAlign: "center",
      render: (record) => {
        return <Text size="sm">{record.deviceName}</Text>;
      },
    },
    {
      accessor: "deviceType",
      title: "Тип устройства",
      textAlign: "center",
      render: (record) => (
        <>
          {record.deviceType}
        </>
      ),
    },
    {
      accessor: "login",
      title: "Инициатор",
      textAlign: "center",
      render: (record) => <> {record.login ? record.login : '-'} </>,
    },
    {
      accessor: "fixedAt",
      title: "Дата и время фиксации",
      textAlign: "center",
      render: (record) => (
        <>
          {formatDateWithTime(record.fixedAt)}
        </>
      ),
    },
    {
      accessor: "status",
      title: "Статус",
      width: 120,
      textAlign: "center",
      render: (record) =>   <CustomBadge
            boxColor={record.status ? "#58A337" : "#FF4243"}
            label={record.status ? "Успешно" : "Ошибка"}
            color={record.status ? "#CCF4B8" : "#FFE8E4"}
          />
    },
    {
      accessor: "details",
      title: "Детали",
      textAlign: "center",
      render: (record) => <> {record.details ? record.details : '-'} </>,
    },
  ] as DataTableColumn<MeterEvent>[];
};
