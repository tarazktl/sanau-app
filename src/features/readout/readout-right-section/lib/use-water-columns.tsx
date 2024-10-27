import { Box, Tooltip } from "@mantine/core";
import { useBaseColumns } from "./use-base-columns";
import {
  IconAlertTriangle,
  IconBattery1,
  IconBattery4,
  IconCircleCheck,
} from "@tabler/icons-react";
import { IReadoutMeter } from "@/entities/readout/types";
import { DataTableColumn, useDataTableColumns } from "mantine-datatable";

export const useWaterColumns = () => {
  const baseColumns = useBaseColumns();

  const serialNumberColumn = {
    accessor: "serialNumber",
    title: "Серийный номер",
    draggable: true,
    toggleable: true,
    render: ({ serialNumber, title }) => {
      return <Box w={100}>{serialNumber ?? title}</Box>;
    },
  } as DataTableColumn<IReadoutMeter>;

  const alertMessage = (
    flowSensorFailureOrAtcAlarm: boolean | null,
    temperatureSensorFaultAlarm: boolean | null,
    waterPipeLeakageFaultAlarm: boolean | null,
    valveFailureAlarm: boolean | null,
    electricityBattery: number | null,
    reverseFlowAlarm: boolean | null
  ): string[] => {
    const errorText: string[] = [];
    if (flowSensorFailureOrAtcAlarm) {
      errorText.push("Ошибка датчика расхода");
    }
    if (temperatureSensorFaultAlarm) {
      errorText.push("Ошибка датчика температуры");
    }
    if (waterPipeLeakageFaultAlarm) {
      errorText.push("Ошибка магнитных помех");
    }
    if (valveFailureAlarm) {
      errorText.push("Ошибка клапана");
    }
    if (electricityBattery !== null && electricityBattery < 20) {
      errorText.push("Низкий заряд батареи");
    }
    if (reverseFlowAlarm) {
      errorText.push("Неисправность обратного потока");
    }
    return errorText;
  };

  const electricityColumns = [
    {
      accessor: "electricityBattery",
      title: "Батерая",
      draggable: true,
      toggleable: true,
      render: ({ electricityBattery }) => {
        console.log(electricityBattery);
        return (
          <Box w={70}>
            {electricityBattery !== null ? (
              electricityBattery <= 40 ? (
                <IconBattery1 color="red" />
              ) : (
                <IconBattery4 color="green" />
              )
            ) : (
              <></>
            )}
          </Box>
        );
      },
    },
  ] as DataTableColumn<IReadoutMeter>[];

  const meterState = [
    {
      accessor: "flowSensorFailureOrAtcAlarm",
      title: "Состояние",
      draggable: true,
      toggleable: true,
      render: ({
        flowSensorFailureOrAtcAlarm,
        temperatureSensorFaultAlarm,
        waterPipeLeakageFaultAlarm,
        valveFailureAlarm,
        electricityBattery,
        reverseFlowAlarm,
      }) => {
        return (
          <Box w={90}>
            {flowSensorFailureOrAtcAlarm ||
            temperatureSensorFaultAlarm ||
            waterPipeLeakageFaultAlarm ||
            valveFailureAlarm ||
            electricityBattery < 20 ||
            reverseFlowAlarm ? (
              <Tooltip
                label={alertMessage(
                  flowSensorFailureOrAtcAlarm,
                  temperatureSensorFaultAlarm,
                  waterPipeLeakageFaultAlarm,
                  valveFailureAlarm,
                  electricityBattery,
                  reverseFlowAlarm
                ).map((item) => item + "\n")}
              >
                <IconAlertTriangle color="red" size={14} />
              </Tooltip>
            ) : (
              <IconCircleCheck size={16} color="green" />
            )}
          </Box>
        );
      },
    },
  ] as DataTableColumn<IReadoutMeter>[];

  const waterColumns = [
    serialNumberColumn,
    ...baseColumns,
    ...electricityColumns,
    ...meterState,
  ] as DataTableColumn<IReadoutMeter>[];

  return waterColumns;
};
