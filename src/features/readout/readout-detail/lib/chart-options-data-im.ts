import {
  WaterParamType,
  WarmParamType,
  ElectricParamType,
  GasParamType,
} from "@/entities/readout/types";

type ChartOptionType = {
  options: Record<string, string | Record<string, string>>;
  colors: Record<string, string>;
  names: Record<string, string>;
};

// Общие данные
const commonColors = {
  diff: "#FFC107",
};

const commonNames = {
  diff: "Расход",
};

// Опции для каждого типа счётчиков
export const chartOptions: Record<
  string,
  {
    options: Record<string, string | Record<string, string>>;
    colors: Record<string, string>;
    names: Record<string, string>;
  }
> = {
  water: {
    options: {
      consumption: "consumption",
      waterIndication: "waterIndication",
      signalIntensity: "signalIntensity",
    },
    colors: {
      consumption: "#FFC107",
      waterIndication: "#FF5722",
      signalIntensity: "#FF9800",
    },
    names: {
      consumption: "Потребление",
      waterIndication: "Индикация воды",
      signalIntensity: "Интенсивность сигнала",
    },
  },
  gas: {
    options: {
      usegascount: "usegascount",
      diff: "diff",
    },
    colors: {
      usegascount: "#FFC107",
      ...commonColors,
    },
    names: {
      usegascount: "Показания",
      ...commonNames,
    },
  },
  electric: {
    options: {
      amperage: {
        phaseA: "phaseA",
        phaseB: "phaseB",
        phaseC: "phaseC",
      },
      positiveActiveEnergy: { diff: "diff" },
      reverseActiveEnergy: { t1: "t1", t2: "t2", t3: "t3" },
      positiveReactiveEnergy: { t1: "t1", t2: "t2", t3: "t3" },
      reverseReactiveEnergy: { t1: "t1", t2: "t2", t3: "t3" },
      voltage: {
        phaseA: "phaseA",
        phaseB: "phaseB",
        phaseC: "phaseC",
      },
    },
    colors: {
      t1: "#FFC107",
      t2: "#FF5722",
      t3: "#FF9800",
      phaseA: "#4CAF50",
      phaseB: "#2196F3",
      phaseC: "#673AB7",
      ...commonColors,
    },
    names: {
      t1: "T1",
      t2: "T2",
      t3: "T3",
      phaseA: "Фаза A",
      phaseB: "Фаза B",
      phaseC: "Фаза C",
      ...commonNames,
    },
  },
  warm: {
    options: {
      energy: { diff: "diff" },
      volume: { diff: "diff" },
      energyC: { diff: "diff" },
      energyMW: { diff: "diff" },
      mass: { diff: "diff" },
      temperature: { diff: "diff" },
      flowBytes: { diff: "diff" },
      mlowBytes: { diff: "diff" },
    },
    colors: { ...commonColors },
    names: { ...commonNames },
  },
};
