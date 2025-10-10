export type TMeterType = "water" | "electric" | "gas" | "warm";
export type TServiceType = TMeterType | "mobile";

export type TElectricDeviceType =
  | "uspd"
  | "gprs"
  | "otan"
  | "dinrail"
  | "lorawan"
  | "dlms-otan"
  | "dlms-uspd"
  | "bluetooth"
  | "alpha-meter"
  //old
  | "gprsMeter"
  | "uspdMeter"
  | "network"
  | "networkServerMeter";
