export interface IWaterReadout {
  createdAt: string | Date;
  alertStatus: boolean;
  batteryPowerAlarm: boolean;
  consumption: number;
  devEUI: string;
  deviceName: string;
  electricityBattery: number;
  fixedAt: string | Date;
  flowSensorFailureOrAtcAlarm: boolean;
  id: string;
  reverseFlowAlarm: boolean;
  signalIntensity: number;
  temperatureSensorFaultAlarm: boolean;
  valveFailureAlarm: boolean;
  waterPipeInstallationPositionReverseAlarm: boolean;
  waterPipeLeakageFaultAlarm: boolean;
  waterIndication: number | null;
}
