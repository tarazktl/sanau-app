import { paramSelectData } from "@/entities/readout/lib";
import { periodSelectData } from "@/entities/readout/lib/period-select-options";
import { IReadoutMeter } from "@/entities/readout/types/readout-meter-type";
import {
  CustomBadge,
  SELECTED_METERS,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TMeterType
} from "@/shared";
import { Anchor, Text } from "@mantine/core";
import {
  DataTableColumn
} from "mantine-datatable";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useMemo, useState } from "react";
import { useBaseColumns } from "./use-base-columns";
import Link from "next/link";
import { getMeterIdsToken } from "@/entities/readout/api";
import { useMutation } from "@tanstack/react-query";
import { useSelectedMetersStore } from "../../readout-detail/lib/selected-meters-store";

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
  const selectedMeterIdFromStructure = params.get("selectedStructure");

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


  const [selectedMeterId, setSelectedMeterId] = useState<string | null>(null);
  const {
    selectedMeterIds,
  } = useSelectedMetersStore((state) => state);

  const { push } = useRouter();

  const {
    mutate: getMeterIdsTokenMutate,
    isPending: isGetMeterIdsTokenPending,
  } = useMutation({
    mutationKey: ["get-meter-ids-token"],
    mutationFn: getMeterIdsToken,
    onSuccess: ({ token }) => {
      showSuccessNotification({
        updateId: "get-meter-ids-token",
        notificationProps: {
          title: "Считывание показаний",
        },
      });

      push(
        `/readout/${meterType}/detail?token=${token}&activeSelectedMeterId=${selectedMeterId}&selectedStructure=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&isSelectAll=true`
      );
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "get-meter-ids-token",
        notificationProps: {
          title: "Ошибка считывания показаний",
          message: error.message,
        },
      });
    },
  });

  const handleGetMeterIdsToken = async (meterId: string) => {
    showLoadingNotification({
      notificationProps: {
        id: "get-meter-ids-token",
        title: "Считывание показаний",
        message: "Пожалуйста, подождите...",
      },
    });
  
    await getMeterIdsTokenMutate({
      meterIds: [meterId],
    }, {
      onSuccess: ({ token }) => {
        showSuccessNotification({
          updateId: "get-meter-ids-token",
          notificationProps: {
            title: "Считывание показаний",
          },
        });
  
        push(
          `/readout/${meterType}/detail?token=${token}&activeSelectedMeterId=${meterId}&selectedStructure=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&isSelectAll=true`
        );
      },
      onError: (error) => {
        showErrorNotification({
          updateId: "get-meter-ids-token",
          notificationProps: {
            title: "Ошибка считывания показаний",
            message: error.message,
          },
        });
      },
    });
  };
  

  const columns = useMemo(() => {
    return [
      {
        accessor: "serialNumber",
        title: "Серийный номер",
        draggable: true,
        toggleable: true,
        render: ({ serialNumber, title, id }) => {
          if (selectedMeterIds.length === 0) {
            return (
              <Anchor
                c="blue.9"
                underline="always"
                // component={Link}
                // passHref
                // href={`/readout/${meterType}/detail?selectedStructure=${selectedMeterIdFromStructure}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&activeSelectedMeterId=${id}&selectedStructures=${id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleGetMeterIdsToken(id); // <-- убрали setSelectedMeterId
                }}
              >
                <Text fz={13}>{serialNumber ?? title}</Text>
              </Anchor>
            );
          }
          return <Text fz={13}>{serialNumber ?? title}</Text>;
        },
      },
      {
        accessor: "svr",
        title: "Номер",
        draggable: true,
        toggleable: true,
        render: ({ svr }) => {
          return <Text fz={13}>{svr}</Text>;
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
