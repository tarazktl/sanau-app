export type PhaseType = 'ONE_PHASE' | 'THREE_PHASE';
export type ConnectionType = 'direct' | 'current-transformer';

export type MeterDetailType = {
  createdAt: string;
  deviceTypeCode: string;
  ip: string;
  lastCheck: string | null | undefined;
  manufacturer: string | null | undefined;
  organization: string | null | undefined;
  port: number;
  serial: string;
  phaseType: PhaseType | null;
  connectionType: ConnectionType | null;
};
