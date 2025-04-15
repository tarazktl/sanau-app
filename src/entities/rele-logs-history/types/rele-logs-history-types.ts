export interface IRelayLogsHistory {
  id: string | number;
  action: string;
  deviceName: string | number;
  fixedAt: Date | string;
  login: string;
  status: string;
}
