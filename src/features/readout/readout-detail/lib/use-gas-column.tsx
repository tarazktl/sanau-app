import { IGasReadout } from "@/entities/readout/types";
import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";

export const useGasColumn = (): DataTableColumn<IGasReadout>[] => {
  const [period] = useQueryState("period");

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
        <>
          {period === "HOURLY"
            ? dayjs(record.fixedAt).format("DD.MM.YYYY HH:mm")
            : dayjs(record.fixedAt).format("DD.MM.YYYY")}
        </>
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
