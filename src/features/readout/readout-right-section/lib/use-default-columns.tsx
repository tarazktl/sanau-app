import { useMemo } from "react";
import { Anchor, Box, Group, Text } from "@mantine/core";
import {
  CustomBadge,
  ImagePreview,
  SELECTED_METERS,
  TMeterType,
} from "@/shared";
import {
  DataTableColumn,
  DataTableColumnToggle,
  useDataTableColumns,
} from "mantine-datatable";
import { IReadoutMeter } from "@/entities/readout/types/readout-meter-type";
import { useBaseColumns } from "./use-base-columns";
import { useQueryState } from "nuqs";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { paramSelectData } from "@/entities/readout/lib";
import { periodSelectData } from "@/entities/readout/lib/period-select-options";

export const useDefaultColumns = () => {
  const baseColumns = useBaseColumns();
  const params = useSearchParams();
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );
  const [querySelectedRecords] = useQueryState(SELECTED_METERS, {
    defaultValue: "",
  });
  const { meterType } = useParams();
  const meterStatus = params.get("meterStatus") || "ALL";
  const selectedMeterIdFromStructure = params.get("selectedMeter");

  const [dateFrom] = useQueryState("dateFrom", {
    defaultValue: previousMonthDate.toISOString(),
  });
  const [dateTo] = useQueryState("dateTo", {
    defaultValue: new Date().toISOString(),
  });
  const [param] = useQueryState("param", {
    defaultValue: paramSelectData[meterType as TMeterType][0].value,
  });
  const [period] = useQueryState("period", {
    defaultValue: periodSelectData[meterType as TMeterType][0].value,
  });

  const columns = useMemo(() => {
    return [
      {
        accessor: "serialNumber",
        title: "Серийный номер",
        draggable: true,
        toggleable: true,
        render: ({ serialNumber, title, id }) => {
          // if (querySelectedRecords.length === 0) {
          //   return (
          //     <Anchor
          //       c="blue.9"
          //       underline="always"
          //       component={Link}
          //       passHref
          //       href={`/readout/${meterType}/detail?selectedMeter=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&activeSelectedMeterId=${id}&selectedMeters=${id}`}
          //     >
          //       <Text fz={13}>{serialNumber ?? title}</Text>
          //     </Anchor>
          //   );
          // }
          return <Text fz={13}>{serialNumber ?? title}</Text>;
        },
      },
      {
        accessor: "ip",
        title: "IP адрес",
        draggable: true,
        toggleable: true,
      },
      {
        accessor: "relayStatus",
        title: "Состояние реле",
        draggable: true,
        toggleable: true,
        width: 150,
        render: ({ relay }) => {
          return (
            <CustomBadge
              label={relay ? "Включено" : "Отключено"}
              color={relay ? "#CCF4B8" : "#FFE8E4"}
              boxColor={relay ? "#58A337" : "#FF4243"}
            />
          );
        },
      },
      ...baseColumns,
    ] as DataTableColumn<IReadoutMeter>[];
  }, [querySelectedRecords]);

  return columns;
};
