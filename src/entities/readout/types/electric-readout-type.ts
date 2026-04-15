export interface IAmperage {
  diff: number;
  fixedAt: Date;
  phaseA: number;
  phaseB: number;
  phaseC: number;
}

export interface IEvent {
  coverCount: number;
  fixedAt: Date;
  powerOffCount: number;
  powerOnCount: number;
  relay: boolean;
}

export interface IPositiveActiveEnergy {
  diff: number;
  fixedAt: Date;
  t1: number;
  t2: number;
  t3: number;
  t4: number;
  total: number;
}

export interface IPower {
  activePower: number;
  coefficient: number;
  diff: number;
  fixedAt: Date;
  frequency: number;
  fullPower: number;
  reactivePower: number;
}

export interface IReverseActiveEnergy {
  diff: number;
  fixedAt: Date;
  t1: number;
  t2: number;
  t3: number;
  t4: number;
  total: number;
}

export interface IReverseReactiveEnergy {
  diff: number;
  fixedAt: Date;
  t1: number;
  t2: number;
  t3: number;
  t4: number;
  total: number;
}

export interface IVoltage {
  diff: number;
  fixedAt: Date;
  phaseA: number;
  phaseB: number;
  phaseC: number;
}

export interface IElectricReadout {
  id?: string;
  type: string;
  demand: null;
  deviceId: string;
  fixedAt: Date;
  deviceName: string;
  amperage: IAmperage;
  event: IEvent;
  positiveActiveEnergy: IPositiveActiveEnergy;
  positiveReactiveEnergy: IPositiveActiveEnergy;
  power: IPower;
  reverseActiveEnergy: IReverseActiveEnergy;
  reverseReactiveEnergy: IReverseReactiveEnergy;
  voltage: IVoltage;
  coeffA: number;
  coeffB: number;
  coeffC: number;
  primaryPositiveActiveEnergy?: IPositiveActiveEnergy;
  primaryReverseActiveEnergy?: IReverseActiveEnergy;
  primaryPositiveReactiveEnergy?: IPositiveActiveEnergy;
  primaryReverseReactiveEnergy?: IReverseReactiveEnergy;
  primaryVoltage?: IVoltage;
  primaryAmperage?: IAmperage;
  primaryPower?: IPower;
}
