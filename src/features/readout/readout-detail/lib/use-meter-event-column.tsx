import { IGasReadout } from "@/entities/readout/types";
import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";
import { MeterEvent } from "@/entities/meter-event/types/meter-event.type";
import { CustomBadge } from "@/shared";

export const useMeterEventColumn = (): DataTableColumn<MeterEvent>[] => {
  const [period] = useQueryState("period");

  return [
    {
      accessor: "deviceName",
      title: "Имя устройства",
      textAlign: "center",
      render: (record) => {
        return <Text>{record.deviceName}</Text>;
      },
    },
    {
      accessor: "deviceType",
      title: "Тип устройства",
      textAlign: "center",
      render: (record) => (
        <>
          {period === "HOURLY"
            ? dayjs(record.fixedAt).format("DD.MM.YYYY HH:mm")
            : dayjs(record.fixedAt).format("DD.MM.YYYY")}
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
          {period === "HOURLY"
            ? dayjs(record.fixedAt).format("DD.MM.YYYY HH:mm")
            : dayjs(record.fixedAt).format("DD.MM.YYYY")}
        </>
      ),
    },
    {
      accessor: "status",
      title: "Статус",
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
