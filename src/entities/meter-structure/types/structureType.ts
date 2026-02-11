import React from "react";


// feeder
// gas
// warm
// map
// water
// substation
// electric
export type StructureIconType = 'feeder' | 'gas' | 'water' | 'substation' | 'electric' | 'warm' | 'map'

export interface IStructure {
	activeMeters: number;
	icon: StructureIconType;
	inactiveMeters: number;
	key: string;
	title: string | React.ReactNode;
	type: string;
	isFider: boolean | null;
	isMain: boolean | null;
	hasChild: boolean;
	parentKey: string | null;
	totalMeters: number;
	filteredTotalMeterByStatus: number;
	children?: IStructure[];
	order?: number;
}

export type TMeterStatus = "ALL" | "ACTIVE" | "INACTIVE";

export interface IMappedStructure {
  activeMeters: number;
  icon: string;
  inactiveMeters: number;
  id: string;
  parentId: string;
  title: string;
  type: string;
  hasChild: boolean;
}

export interface IConcentratorStructure {
  active: boolean;
  address: null;
  apnName: string;
  apnPassword: string;
  apnUsername: string;
  city: null | string;
  createdAt: Date;
  deviceId: number;
  domainIp: string;
  domainPort: number;
  ethernetGateway: string;
  ethernetIp: string;
  ethernetMask: string;
  id: string;
  interval: 1;
  ip: string;
  lastFixDate: string;
  mode: string;
  name: string;
  pollsPerDay: number;
  port: number;
  region: null | string;
  schedule: string;
  startTime: number;
  totalMeters: number;
  zeroDay: number;
  zeroTime: number;
}

export interface IMeterInfo {
  address: null | string;
  avtoCounter: "Да" | "Нет";
  checkTime: string;
  fio: string;
  manufacturer: null | string;
  organization: null | string;
  personalAccountNumber: string;
  startTime: string;
  type: string;
  vid: string;
  temperature: number;
  battery: number;

  imsi: string;
  iccid: string;
  signalNoise: number;
  iccId: string;
  softwareVersion: string;
  spareBatteryMilliVolt: number;
  caliber: string;
  signalIntensity: number;
  imei: string;
  workTime: string;
  csq: string;
}
