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
