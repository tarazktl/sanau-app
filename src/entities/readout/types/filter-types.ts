export type ElectricParamType =
  | "amperage"
  | "reverseReactiveEnergy"
  | "positiveReactiveEnergy"
  | "reverseActiveEnergy"
  | "positiveActiveEnergy"
  | "voltage";
// | "power";

export type WarmParamType =
  | "volume"
  | "energy"
  | "energyC"
  | "energyMW"
  | "mass"
  | "temperature"
  | "flowBytes"
  | "mlowBytes";

export type WaterParamType =
  | "consumption"
  | "waterIndication"
  | "signalIntensity";

export type GasParamType = "usegascount" | "diff";

export type OptionParamType<T> = "all" | T;

export type DatePeriodType =
  | "DAILY"
  | "MONTHLY"
  | "HOURLY"
  | "CURRENT"
  | "QUARTERLY";

export type SelectOption<T> = {
  value: T;
  label: string;
};

export type IReadoutFilterToken = {
  token: string;
  meterIds: {
    meterId: string;
    title: string;
  }[];
  deviceType: string;
  deviceTypeName: string;
};
