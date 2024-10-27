import { IGasReadout } from "@/entities/readout/types";
import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import dayjs from "dayjs";

export const useGasColumn = (): DataTableColumn<IGasReadout>[] => {
  return [
    {
      accessor: "barcode",
      title: "Серийный номер",
      textAlign: "center",
      render: (record) => {
        return <Text>{record.barcode}</Text>;
      },
    },
    {
      accessor: "fixedAt",
      title: "Дата и время фиксации",
      textAlign: "center",
      render: (record) => (
        <> {dayjs(record.fixedAt).format("DD.MM.YYYY HH:mm")} </>
      ),
    },
    {
      accessor: "diff",
      title: "Разница (м3)",
      textAlign: "center",
      render: (record) => <> {record.diff ? record.diff : 0} </>,
    },
    {
      accessor: "usegascount",
      title: "Показания (м3)",
      textAlign: "center",
    },
  ] as DataTableColumn<IGasReadout>[];
};
