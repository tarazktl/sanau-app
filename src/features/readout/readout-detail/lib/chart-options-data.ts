import {
  WaterParamType,
  WarmParamType,
  ElectricParamType,
  GasParamType,
} from "@/entities/readout/types";

export const waterChartOptions: {
  [key in WaterParamType]: WaterParamType;
} = {
  consumption: "consumption",
  waterIndication: "waterIndication",
  signalIntensity: "signalIntensity",
};

export const gasChartOptions: {
  [key in GasParamType]: GasParamType;
} = {
  usegascount: "usegascount",
  diff: "diff",
};

export const electricChartOptions: {
  [key in ElectricParamType]: Record<
    string,
    "diff" | "t1" | "t2" | "t3" | "phaseA" | "phaseB" | "phaseC" | "activePower" | "reactivePower" | "fullPower"
  >;
} = {
  amperage: {
    phaseA: "phaseA",
    phaseB: "phaseB",
    phaseC: "phaseC",
  },
  positiveActiveEnergy: {
    diff: "diff",
  },
  reverseActiveEnergy: {
    t1: "t1",
    t2: "t2",
    t3: "t3",
  },
  positiveReactiveEnergy: {
    t1: "t1",
    t2: "t2",
    t3: "t3",
  },
  reverseReactiveEnergy: {
    t1: "t1",
    t2: "t2",
    t3: "t3",
  },
  voltage: {
    phaseA: "phaseA",
    phaseB: "phaseB",
    phaseC: "phaseC",
  },
  primaryPositiveActiveEnergy: {
    diff: "diff",
  },
  primaryReverseActiveEnergy: {
    t1: "t1",
    t2: "t2",
    t3: "t3",
  },
  primaryPositiveReactiveEnergy: {
    t1: "t1",
    t2: "t2",
    t3: "t3",
  },
  primaryReverseReactiveEnergy: {
    t1: "t1",
    t2: "t2",
    t3: "t3",
  },
  primaryVoltage: {
    phaseA: "phaseA",
    phaseB: "phaseB",
    phaseC: "phaseC",
  },
  primaryAmperage: {
    phaseA: "phaseA",
    phaseB: "phaseB",
    phaseC: "phaseC",
  },
  primaryPower: {
    activePower: "activePower",
    reactivePower: "reactivePower",
    fullPower: "fullPower",
  },
};

export const warmChartOptions: {
  [key in WarmParamType]: Record<string, "diff1" | "t1" | "t2">;
} = {
  energy: {
    diff: "diff1",
  },
  volume: {
    diff: "diff1",
  },
  energyC: {
    diff: "diff1",
  },
  energyMW: {
    diff: "diff1",
  },
  mass: {
    diff: "diff1",
  },
  temperature: {
    diff: "diff1",
  },
  flowBytes: {
    diff: "diff1",
  },
  mlowBytes: {
    diff: "diff1",
  },
};

export const electricSeriesColorsOptions: {
  [key: string]: string;
} = {
  t1: "#FFC107",
  t2: "#FF5722",
  t3: "#FF9800",
  phaseA: "#4CAF50",
  phaseB: "#2196F3",
  phaseC: "#673AB7",
  diff: "#FFC107",
  activePower: "#E91E63",
  reactivePower: "#9C27B0",
  fullPower: "#00BCD4",
};

export const warmSeriesColorsOptions: {
  [key: string]: string;
} = {
  diff: "#FFC107",
};

export const waterSeriesColorsOptions: {
  [key: string]: string;
} = {
  consumption: "#FFC107",
  waterIndication: "#FF5722",
  signalIntensity: "#FF9800",
};

export const gasSeriesColorsOptions: {
  [key: string]: string;
} = {
  usegascount: "#FFC107",
  diff: "#FF5722",
};

export const electricSeriesNameOptions: {
  [key: string]: string;
} = {
  t1: "T1",
  t2: "T2",
  t3: "T3",
  phaseA: "Фаза A",
  phaseB: "Фаза B",
  phaseC: "Фаза C",
  diff: "Расход",
  activePower: "Активная",
  reactivePower: "Реактивная",
  fullPower: "Полная",
};

export const warmSeriesNameOptions: {
  [key: string]: string;
} = {
  diff: "Расход",
};

export const waterSeriesNameOptions: {
  [key: string]: string;
} = {
  consumption: "Потребление",
  waterIndication: "Индикация воды",
  signalIntensity: "Интенсивность сигнала",
};

export const gasSeriesNameOptions: {
  [key: string]: string;
} = {
  usegascount: "Показания",
  diff: "Разница",
};
