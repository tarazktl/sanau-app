import { TMeterType } from "@/shared";
import {
  DatePeriodType,
  ElectricParamType,
  GasParamType,
  OptionParamType,
  SelectOption,
  WarmParamType,
  WaterParamType,
} from "../types/filter-types";

export const electricParamOptions: {
  value: ElectricParamType;
  label: string;
}[] = [
  {
    value: "positiveActiveEnergy",
    label: "Активная энергия +",
  },
  {
    value: "reverseActiveEnergy",
    label: "Активная энергия -",
  },
  {
    value: "positiveReactiveEnergy",
    label: "Реактивная энергия +",
  },
  {
    value: "reverseReactiveEnergy",
    label: "Реактивная энергия -",
  },
  {
    value: "amperage",
    label: "Ток",
  },
  {
    value: "voltage",
    label: "Напряжение",
  },

  // {
  //   value: "power",
  //   label: "Мощность по фазам",
  // },
];

export const primaryElectricParamOptions: {
  value: ElectricParamType;
  label: string;
}[] = [
  {
    value: "primaryPositiveActiveEnergy",
    label: "Перв. активная энергия +",
  },
  {
    value: "primaryReverseActiveEnergy",
    label: "Перв. активная энергия -",
  },
  {
    value: "primaryPositiveReactiveEnergy",
    label: "Перв. реактивная энергия +",
  },
  {
    value: "primaryReverseReactiveEnergy",
    label: "Перв. реактивная энергия -",
  },
  {
    value: "primaryAmperage",
    label: "Перв. ток",
  },
  {
    value: "primaryVoltage",
    label: "Перв. напряжение",
  },
  {
    value: "primaryPower",
    label: "Перв. мощность",
  },
];

export const warmParamOptions: {
  value: WarmParamType;
  label: string;
}[] = [
  {
    value: "volume",
    label: "Объем",
  },
  {
    value: "energy",
    label: "Энергия",
  },
  {
    value: "energyC",
    label: "Энергия C",
  },
  {
    value: "energyMW",
    label: "Энергия MW",
  },
  {
    value: "mass",
    label: "Масса",
  },
  {
    value: "temperature",
    label: "Температура",
  },
];

export const waterParamOptions: {
  value: WaterParamType;
  label: string;
}[] = [
  {
    value: "consumption",
    label: "Расход за период",
  },
  {
    value: "waterIndication",
    label: "Показания",
  },
  {
    value: "signalIntensity",
    label: "Мощность сигнала",
  },
];

export const gasParamOptions: {
  value: GasParamType;
  label: string;
}[] = [
  {
    value: "usegascount",
    label: "Потребление",
  },
  {
    value: "diff",
    label: "Разница",
  },
];

export const allParamOptions: {
  value: "all";
  label: "Все";
}[] = [
  {
    value: "all",
    label: "Все",
  },
];

export const paramSelectData: {
  [key in TMeterType]: SelectOption<
    | OptionParamType<
        WarmParamType | ElectricParamType | WaterParamType | GasParamType
      >
    | DatePeriodType
  >[];
} = {
  water: [...allParamOptions, ...waterParamOptions],
  electric: [...allParamOptions, ...electricParamOptions],
  warm: [...allParamOptions, ...warmParamOptions],
  gas: [...allParamOptions, ...gasParamOptions],
};
