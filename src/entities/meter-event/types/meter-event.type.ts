

export type MeterEvent = {
    id: string;
    deviceName: string;
    meterId: string;
    deviceType: string;
    login: string;
    fixedAt: string;
    action: string;
    status: boolean;
    details: string;
}