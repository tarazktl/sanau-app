export interface IRelayHistory {
  serial: string;
  ip: string;
  id: string;
  message: string;
  status: {
    name: string;
    text: string;
  };
  deviceType?: {
    name: string;
    text: string;
  };
  createdAt?: string;
  createdBy?: string;
  successCount?: number;
  totalCount?: number;
  failureCount?: number;
  updatedAt?: string;
  relayAction?: {
    action: string;
    text: string;
  };
}
