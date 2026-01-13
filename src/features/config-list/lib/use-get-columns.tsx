import { IMeterConfig } from "@/entities/configuration/types/configuration-type";
import { DataTableColumn } from "mantine-datatable";

// export interface IMeterConfig {
//     active: boolean;
//     id: string;
//     meterType: string;
//     title: string;
//   }

export const useGetColumns = (): DataTableColumn<IMeterConfig>[] => {
  const columns = [
    {
      accessor: "title",
      title: "Название",
    },
    {
      accessor: "ip",
      title: "IP адрес",
    },
    {
      accessor: "meterType",
      title: "Тип счетчика",
    },
    {
      accessor: "active",
      title: "Активен",
      render: (value: boolean) => (value ? "Да" : "Нет"),
    },
  ] as DataTableColumn<IMeterConfig>[];

  return columns;
};
