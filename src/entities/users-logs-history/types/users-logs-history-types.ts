export interface IUserLog {
  id: string;
  fullName: string;
  action: string;
  userRole: string;
  createdAt: string;
  meterCommonType: string | null;
  meterSpecificType: string | null;
  meterSerialNumber: string | null;
  managedUserFullName: string;
}
export interface IPaginatedUserLogs {
  page: number;
  size: number;
  hasNext: boolean;
  totalPage: number;
  totalElementsOnPage: number;
  elementsSize: number;
  data: IUserLog[];
}
