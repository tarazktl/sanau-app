export interface ISystemLog {
  id: string;
  action: string;
  createdAt: string;
  meterCommonType: string;
  meterSerialNumber: string;
  meterSpecificType: string;
  serviceName: string;
}

export interface IPaginatedSystemLogs {
  data: ISystemLog[];
  elementsSize: number;
  hasNext: boolean;
  page: number;
  size: number;
  totalElementsOnPage: number;
  totalPage: number;
}
