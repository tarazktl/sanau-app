export interface IReleLogsHistory {
  id: string | number;
  action: string;
  deviceName: string | number;
  fixedAt: Date | string;
  login: string;
  status: string;
}
