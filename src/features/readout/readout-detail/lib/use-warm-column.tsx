import { Text } from "@mantine/core";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";



import { IWarmReadout, WarmParamType } from "@/entities/readout/types";


export const useWarmColumns = (paramType: WarmParamType | string) => {
  const [period] = useQueryState("period");

  const defaultColumn = {
    id: "meter",
    title: <Text ta="center">Счетчик</Text>,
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
        render: (record: IWarmReadout) => {
          return (
            <>
              {period === "HOURLY"
                ? dayjs(record.fixedAt).format("DD.MM.YYYY HH:mm")
                : dayjs(record.fixedAt).format("DD.MM.YYYY")}
            </>
          );
        },
      },
    ],
  };
  const energy = {
		id: 'energy',
		title: <Text ta="center">Энергия (ГДж/ГКал/МВт·ч)</Text>,
		columns: [
			{
				accessor: 'energy-t1',
				title: 'ГДж',
				textAlignment: 'center',
				render: (record: IWarmReadout) => {
					const t1 = record.energy?.t1;
					return (
						<>
							{' '}
							{t1 !== null && !isNaN(Number(t1))
								? Number(t1).toFixed(2)
								: '-'}{' '}
						</>
					);
				},
			},
			{
				accessor: 'energy-diff1',
				title: 'Расход ',
				textAlignment: 'center',
				render: (record: IWarmReadout) => {
					const diff1 = record.energy?.diff1;
					return (
						<>
							{' '}
							{diff1 !== null && !isNaN(Number(diff1))
								? Number(diff1).toFixed(2)
								: '-'}{' '}
						</>
					);
				},
			},
			{
				accessor: 'energyc-t1',
				title: 'ГКал',
				textAlignment: 'center',
				render: (record: IWarmReadout) => {
					const t1 = record.energyC?.t1;
					return (
						<>
							{' '}
							{t1 !== null && !isNaN(Number(t1))
								? Number(t1).toFixed(2)
								: '-'}{' '}
						</>
					);
				},
			},
			{
				accessor: 'energyc-diff1',
				title: 'Расход',
				textAlignment: 'center',
				render: (record: IWarmReadout) => {
					const diff1 = record.energyC?.diff1;
					return (
						<>
							{' '}
							{diff1 !== null && !isNaN(Number(diff1))
								? Number(diff1).toFixed(2)
								: '-'}{' '}
						</>
					);
				},
			},
			{
				accessor: 'energym-t1',
				title: 'МВт·ч',
				textAlignment: 'center',
				render: (record: IWarmReadout) => {
					const t1 = record.energyMW?.t1;
					return (
						<>
							{' '}
							{t1 !== null && !isNaN(Number(t1))
								? Number(t1).toFixed(2)
								: '-'}{' '}
						</>
					);
				},
			},
			{
				accessor: 'energym-diff1',
				title: 'Расход',
				textAlignment: 'center',
				render: (record: IWarmReadout) => {
					const diff1 = record.energyMW?.diff1;
					return (
						<>
							{' '}
							{diff1 !== null && !isNaN(Number(diff1))
								? Number(diff1).toFixed(2)
								: '-'}{' '}
						</>
					);
				},
			},
		],
	};

  const temp = {
    id: "temperature",
    title: <Text ta="center">Температура (°C)</Text>,
    columns: [
      {
        accessor: "temperature-t1",
        title: "Т1",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const t1 = record.temperature?.t1;
          return (
            <>
              {" "}
              {t1 !== null && !isNaN(Number(t1))
                ? Number(t1).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
      {
        accessor: "temperature-t2",
        title: "Т2",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const t2 = record.temperature?.t2;
          return (
            <>
              {" "}
              {t2 !== null && !isNaN(Number(t2))
                ? Number(t2).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
      {
        accessor: "temperature-diff1",
        title: "Δ Т",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const diff1 = record.temperature?.diff1;
          return (
            <>
              {" "}
              {diff1 !== null && !isNaN(Number(diff1))
                ? Number(diff1).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
    ],
  };

  const weight = {
    id: "weight",
    title: <Text ta="center">Масса теплоносителя (тонн (т))</Text>,
    columns: [
      {
        accessor: "weight-w1",
        title: "Мпв",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const t1 = record.mass?.t1;
          return (
            <>
              {" "}
              {t1 !== null && !isNaN(Number(t1))
                ? Number(t1).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
      {
        accessor: "w2",
        title: "Мов",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const t2 = record.mass?.t2;
          return (
            <>
              {" "}
              {t2 !== null && !isNaN(Number(t2))
                ? Number(t2).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
      {
        accessor: "weight-diff1",
        title: "Расход",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const diff1 = record.mass?.diff1;
          return (
            <>
              {" "}
              {diff1 !== null && !isNaN(Number(diff1))
                ? Number(diff1).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
    ],
  };

  const volume = {
    id: "volume",
    title: <Text ta="center">Объем теплоносителя (м³)</Text>,
    columns: [
      {
        accessor: "volum-v1",
        title: "Vпв",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const t1 = record.volume?.t1;
          return (
            <>
              {" "}
              {t1 !== null && !isNaN(Number(t1))
                ? Number(t1).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
      {
        accessor: "volum-v2",
        title: "Vов",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const t2 = record.volume?.t2;
          return (
            <>
              {" "}
              {t2 !== null && !isNaN(Number(t2))
                ? Number(t2).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
      {
        accessor: "volume-diff1",
        title: "Расход",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const diff1 = record.volume?.diff1;
          return (
            <>
              {" "}
              {diff1 !== null && !isNaN(Number(diff1))
                ? Number(diff1).toFixed(2)
                : "-"}{" "}
            </>
          );
        },
      },
    ],
  };

  const time = {
    id: "time",
    title: <Text ta="center">Время (часы)</Text>,
    columns: [
      {
        accessor: "workTime",
        title: "Время работы",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const val = record.workTime;
          return <>{val !== null && val !== undefined ? val : "-"}</>;
        },
      },
      {
        accessor: "idleTime",
        title: "Время простоя",
        textAlignment: "center",
        render: (record: IWarmReadout) => {
          const val = record.idleTime;
          return <>{val !== null && val !== undefined ? val : "-"}</>;
        },
      },
    ],
  };

  if (paramType === "energy") {
    return [defaultColumn, energy];
  }

  if (paramType === "temperature") {
    return [defaultColumn, temp];
  }

  if (paramType === "mass") {
    return [defaultColumn, weight];
  }

  if (paramType === "volume") {
    return [defaultColumn, volume];
  }

  return [defaultColumn, energy, temp, weight, volume, time];
};
