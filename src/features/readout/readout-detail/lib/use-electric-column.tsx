import { Text } from "@mantine/core";
import dayjs from "dayjs";
import { ElectricParamType, IElectricReadout } from "@/entities/readout/types";
import { useQueryState } from "nuqs";

export const useElectricColumns = (paramType: ElectricParamType | string) => {
  const [period] = useQueryState("period");

  const defaultColumn = {
    id: "meter",
    title: (
      <Text fz={13} ta="center">
        Счетчик
      </Text>
    ),
    columns: [
      {
        accessor: "deviceId",
        title: "Серийный номер",
        textAlignment: "center",
      },
      {
        accessor: "fixedAt",
        title: "Дата",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return (
            <>
              {period === "HOURLY" || period === "QUARTERLY"
                ? dayjs(record.fixedAt).format("DD.MM.YYYY HH:mm")
                : dayjs(record.fixedAt).format("DD.MM.YYYY")}
            </>
          );
        },
      },
    ],
  };
  const positiveActiveEnergy = {
    id: "positiveActiveEnergy",
    title: (
      <Text fz={13} ta="center">
        Активная энергия +, кВт*ч
      </Text>
    ),
    columns: [
      {
        accessor: "diff1",
        title: "Расход за период",
        key: "diff1",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveActiveEnergy?.diff || "-"} </>;
        },
      },
      {
        accessor: "total",
        title: "Всего",
        key: "t1-1",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveActiveEnergy?.total || "-"} </>;
        },
      },
      {
        accessor: "t1",
        title: "Т1",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveActiveEnergy?.t1 || "-"} </>;
        },
      },
      {
        accessor: "t2",

        title: "Т2",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveActiveEnergy?.t2 || "-"} </>;
        },
      },
      {
        accessor: "t3",
        title: "Т3",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveActiveEnergy?.t3 || "-"} </>;
        },
      },
      {
        accessor: "t4",
        title: "Т4",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveActiveEnergy?.t4 || "-"} </>;
        },
      },
    ],
  };
  const reverseActiveEnergy = {
    id: "reverseActiveEnergy",
    title: (
      <Text fz={13} ta="center">
        {" "}
        Активная энергия -, кВт*ч
      </Text>
    ),
    columns: [
      {
        accessor: "diff2",
        title: "Расход за период",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseActiveEnergy?.diff || "-"} </>;
        },
      },
      {
        accessor: "total12",
        title: "Всего",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseActiveEnergy?.total || "-"} </>;
        },
      },
      {
        accessor: "t12",
        title: "Т1",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseActiveEnergy?.t1 || "-"} </>;
        },
      },
      {
        accessor: "t22",
        title: "Т2",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseActiveEnergy?.t2 || "-"} </>;
        },
      },
      {
        accessor: "t32",
        title: "Т3",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseActiveEnergy?.t3 || "-"} </>;
        },
      },
      {
        accessor: "t42",
        title: "Т4",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseActiveEnergy?.t4 || "-"} </>;
        },
      },
    ],
  };
  const positiveReactiveEnergy = {
    id: "positiveReactiveEnergy",
    title: (
      <Text fz={13} ta="center">
        Реактивная энергия +, кВт*ч
      </Text>
    ),
    columns: [
      {
        accessor: "diff3",
        title: "Расход за период",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveReactiveEnergy?.diff || "-"} </>;
        },
      },
      {
        accessor: "total13",
        title: "Всего",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveReactiveEnergy?.total || "-"} </>;
        },
      },
      {
        accessor: "t13",
        title: "Т1",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveReactiveEnergy?.t1 || "-"} </>;
        },
      },
      {
        accessor: "t23",
        textAlignment: "center",
        title: "Т2",
        render: (record: IElectricReadout) => {
          return <> {record.positiveReactiveEnergy?.t2 || "-"} </>;
        },
      },
      {
        accessor: "t33",
        title: "Т3",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveReactiveEnergy?.t3 || "-"} </>;
        },
      },
      {
        accessor: "t43",
        title: "Т4",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.positiveReactiveEnergy?.t4 || "-"} </>;
        },
      },
    ],
  };
  const reverseReactiveEnergy = {
    id: "reverseReactiveEnergy",
    title: (
      <Text fz={13} ta="center">
        Реактивная энергия -, кВт*ч
      </Text>
    ),

    columns: [
      {
        accessor: "diff4",
        title: "Расход за период",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseReactiveEnergy?.diff || "-"} </>;
        },
      },
      {
        accessor: "total14",
        title: "Всего",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseReactiveEnergy?.total || "-"} </>;
        },
      },
      {
        accessor: "t14",
        title: "Т1",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseReactiveEnergy?.t1 || "-"} </>;
        },
      },
      {
        accessor: "t24",
        title: "Т2",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseReactiveEnergy?.t2 || "-"} </>;
        },
      },
      {
        accessor: "t34",
        title: "Т3",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseReactiveEnergy?.t3 || "-"} </>;
        },
      },
      {
        accessor: "t44",
        title: "Т4",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.reverseReactiveEnergy?.t4 || "-"} </>;
        },
      },
    ],
  };
  const power = {
    id: "power",
    title: (
      <Text fz={13} ta="center">
        Мощность, Вт
      </Text>
    ),
    columns: [
      {
        accessor: "activePower",
        title: "Активная",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.power?.activePower || "-"} </>;
        },
      },
      {
        accessor: "reactivePower",
        title: "Реактивная",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.power?.reactivePower || "-"} </>;
        },
      },
      {
        accessor: "fullPower",
        title: "Общая",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.power?.fullPower || "-"} </>;
        },
      },
      {
        accessor: "coefficient",
        title: "Коэффициент",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.power?.coefficient || "-"} </>;
        },
      },
      {
        accessor: "frequency",
        title: "Частота",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.power?.frequency || "-"} </>;
        },
      },
    ],
  };
  const voltage = {
    id: "voltage",
    title: (
      <Text fz={13} ta="center">
        {" "}
        Напряжение, В
      </Text>
    ),
    columns: [
      {
        accessor: "phaseA",
        textAlignment: "center",
        title: "Фаза А",
        render: (record: IElectricReadout) => {
          return <> {record.voltage?.phaseA || "-"} </>;
        },
      },
      {
        accessor: "phaseB",
        title: "Фаза B",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.voltage?.phaseB || "-"} </>;
        },
      },
      {
        accessor: "phaseC",
        title: "Фаза C",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.voltage?.phaseC || "-"} </>;
        },
      },
    ],
  };
  const amperage = {
    id: "amperage",
    title: (
      <Text fz={13} ta="center">
        Ток, А
      </Text>
    ),
    columns: [
      {
        accessor: "phaseA2",
        title: "Фаза А",
        render: (record: IElectricReadout) => {
          return <> {record.amperage?.phaseA || "-"} </>;
        },
        textAlignment: "center",
      },
      {
        accessor: "phaseB2",
        title: "Фаза B",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.amperage?.phaseB || "-"} </>;
        },
      },
      {
        accessor: "phaseC2",
        title: "Фаза C",
        textAlignment: "center",
        render: (record: IElectricReadout) => {
          return <> {record.amperage?.phaseC || "-"} </>;
        },
      },
    ],
  };
  switch (paramType) {
    case "positiveActiveEnergy":
      return [defaultColumn, positiveActiveEnergy];
    case "positiveReactiveEnergy":
      return [defaultColumn, positiveReactiveEnergy];
    case "power":
      return [defaultColumn, power];
    case "reverseActiveEnergy":
      return [defaultColumn, reverseActiveEnergy];
    case "reverseReactiveEnergy":
      return [defaultColumn, reverseReactiveEnergy];
    case "voltage":
      return [defaultColumn, voltage];
    case "amperage":
      return [defaultColumn, amperage];
    default:
      return [
        defaultColumn,
        positiveActiveEnergy,
        reverseActiveEnergy,
        positiveReactiveEnergy,
        reverseReactiveEnergy,
        power,
        voltage,
        amperage,
      ];
  }
};
