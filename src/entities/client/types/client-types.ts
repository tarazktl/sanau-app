export interface IClient {
  id: string;
  createdAt: string;
  roleName: string;
  fullName: string;
  personalAccountNumber: string | null;
  phoneNumber: string;
  email: string | null;
  status: string | null;
}
export interface IPaginatedClient {
  page: number;
  size: number;
  hasNext: boolean;
  totalPage: number;
  totalElementsOnPage: number;
  elementsSize: number;
  data: IClient[];
}
export enum EClientType {
  YL = "yl",
  FL = "fl",
}
