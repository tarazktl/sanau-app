import { IWaterReadout, WaterParamType } from "@/entities/readout/types";
import { Box } from "@mantine/core";
import { IconAlertTriangle, IconCircleCheck } from "@tabler/icons-react";
import dayjs from "dayjs";
import { DataTableColumn } from "mantine-datatable";
import { useQueryState } from "nuqs";

export const useWaterColumn = (
  paramType: WaterParamType | string
): DataTableColumn<IWaterReadout>[] => {
  const [period] = useQueryState("period");

  const defaultColumn = [
    {
      accessor: "deviceName",
      title: "Серийный номер",
      textAlignment: "center",
    },
    {
      accessor: "fixedAt",
      title: "Дата",
      textAlignment: "center",
      render: (record: IWaterReadout) => {
        return (
          <>
            {period === "HOURLY"
              ? dayjs(record.fixedAt).format("DD.MM.YYYY HH:mm")
              : dayjs(record.fixedAt).format("DD.MM.YYYY")}
          </>
        );
      },
    },
  ];

  const consumption = {
    accessor: "consumption",
    title: "Расход за период (м3)",
    textAlignment: "center",
  };

  const waterIndication = {
    accessor: "waterIndication",
    title: "Показания (м3)",
    textAlignment: "center",
    render: (record: IWaterReadout) => {
      return <> {record.waterIndication ? record.waterIndication : "-"} </>;
    },
  };

  const signalIntensity = {
    accessor: "signalIntensity",
    title: "Мощность сигнала",
    textAlignment: "center",
  };

  const electricityBattery = {
    accessor: "electricityBattery",
    title: "Батарея (%)",
    textAlignment: "center",
  };

  const batteryPowerAlarm = {
    accessor: "batteryPowerAlarm",
    title: "Статус",
    textAlignment: "center",
    render: ({
      flowSensorFailureOrAtcAlarm,
      temperatureSensorFaultAlarm,
      waterPipeLeakageFaultAlarm,
      valveFailureAlarm,
      electricityBattery,
      reverseFlowAlarm,
    }: IWaterReadout) => {
      return (
        <Box
          style={{
            cursor: "pointer",
          }}
        >
          {flowSensorFailureOrAtcAlarm ||
          temperatureSensorFaultAlarm ||
          waterPipeLeakageFaultAlarm ||
          valveFailureAlarm ||
          electricityBattery < 20 ||
          reverseFlowAlarm ? (
            <IconAlertTriangle color="red" size={14} />
          ) : (
            <IconCircleCheck size={16} color="green" />
          )}
        </Box>
      );
    },
  };

  if (paramType === "consumption") {
    return [...defaultColumn, consumption];
  }

  if (paramType === "waterIndication") {
    return [...defaultColumn, waterIndication];
  }

  if (paramType === "signalIntensity") {
    return [...defaultColumn, signalIntensity];
  }

  if (paramType === "electricityBattery") {
    return [...defaultColumn, electricityBattery];
  }

  if (paramType === "batteryPowerAlarm") {
    return [...defaultColumn, batteryPowerAlarm];
  }

  return [
    ...defaultColumn,
    consumption,
    waterIndication,
    signalIntensity,
    electricityBattery,
    batteryPowerAlarm,
  ];
};
