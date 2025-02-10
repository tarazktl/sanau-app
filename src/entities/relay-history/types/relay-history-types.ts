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

export type RelayHistoryRecord = {
  deviceType: {
    name: string | null;
    text: string | null;
  } | null;
  createdAt: string | null;
  createdBy: string | null;
  successCount: number | null;
  id: string | null;
  totalCount: number | null;
  failureCount: number | null;
  updatedAt: string | null;
  relayAction: {
    action: "relayOn" | "relayOff";
    text: string | null;
  } | null;
  status: {
    name: "completed" | "error" | "partially-completed";
    text: string | null;
  } | null;
};

export interface IRelayHistoryById {
  serial: string;
  historyId: string;
  ip: string;
  id: string;
  message: string;
  status: {
    name: string;
    text: string;
  };
}

export interface IRelayDeviceTypes {
  name: string;
  deviceType: string;
}
