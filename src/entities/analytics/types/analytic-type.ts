export interface IAnalyticsParamType {
  type: string;
  periodType: string;
  groupId?: string;
}

interface IAnalyticsInfo {
  date: string;
  diff: number;
  meterName: string;
  meterType: string;
  percentageInfo: {
    percentage: number;
    percentageDirection: "up" | "down";
  };
}

export interface IAnalyticsDataType {
  min: IAnalyticsInfo;
  max: IAnalyticsInfo;
  total: {
    from: string;
    to: string;
    total: number;
    percentageInfo: {
      percentage: number;
      percentageDirection: "up" | "down";
    };
  };
}

export interface IAnalyticsTopMetersData {
  date: string;
  groupName: string;
  id: string;
  meterName: string;
  meterType: string;
  percentageInfo: {
    percentage: number;
    percentageDirection: "up" | "down";
  };
  total: number;
}

export interface IAnalyticsTopMeters {
  data: IAnalyticsTopMetersData[];
}

export interface IAnalyticAllMetersData {
  meterType: string;
  notReceived: number;
  received: number;
  total: number;
}

export interface IAnalyticAllMeters {
  notReceived: number;
  percentageNotReceived: number;
  percentageReceived: number;
  received: number;
  total: number;
  meterTypes: IAnalyticAllMetersData[];
}

export interface IAnalyticChartData {
  id: string;
  date: string;
  total: number;
}

export interface IAnalyticChart {
  data: IAnalyticChartData[];
}

// Unpolled Meters Types
export interface IUnpolledMeter {
  meterId: string;
  serialNumber: string;
  meterType: string;
  personalAccount: string;
  fullName: string;
  fullAddress: string;
  lastDataDate: string;
  noDataPeriod: string;
}

export interface IUnpolledMetersResponse {
	data: IUnpolledMeter[];
	totalElements: number;
	elementsSize: number;
	totalPages: number;
	size: number;
	number: number;
}

export interface IUnpolledMetersParams extends IAnalyticsParamType {
  page?: number;
  size?: number;
}
