export type DownloadReportParam = {
  from?: string | Date;
  to?: string | Date;
  meters: string[];
  recordId: string;
  type: string;
  meterType: string;
  timeType: string;
  parameter: string;
};

export interface IReportMeter {
  activeMeters: number;
  icon: string;
  inactiveMeters: number;
  key: string;
  title: string;
  type: string;
  hasChild: boolean;
}

export interface IReportType {
  value: string;
  description: string;
  type: string;
  meterType: string;
  timeType: string;
  parameter: string;
}

export interface IConcentrator {
  active: boolean;
  address: string | null;
  apnName: string;
  apnPassword: string;
  apnUsername: string;
  city: string | null;
  createdAt: string;
  deviceId: number;
  domainIp: string;
  domainPort: number;
  ethernetGateway: string;
  ethernetIp: string;
  ethernetMask: string;
  id: string;
  interval: number;
  ip: string;
  lastFixDate: string;
  mode: string;
  name: string | null;
  pollsPerDay: number;
  port: number;
  region: string | null;
  schedule: string;
  startTime: number;
  totalMeters: number;
  zeroDay: number;
  zeroTime: number;
}
