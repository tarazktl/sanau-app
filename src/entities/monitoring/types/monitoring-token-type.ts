export type MonitoringPostBody = {
  meterType: string;
  to: string;
  type: "DAILY" | "HOURLY";
  from: string;
  meterIds: string[];
};
