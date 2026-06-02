export interface IWarmReadout {
  id: string;
  deviceId: string;
  fixedAt: string;
  type: string;
  energy: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  energyC: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  energyMW: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  volume: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  mass: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  flowBytes: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  mlowBytes: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  temperature: {
    id: string;
    t1: number;
    t2: number;
    diff1?: number;
  };
  workTime: number | null;
  idleTime: number | null;
}
