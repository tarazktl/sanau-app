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

export interface ICreateClientYl {
  email: string;
  fathersname: string;
  firstname: string;
  lastname: string;
  organization: string;
  personalAccountNumber: string;
  phoneNumber: string;
  position: string;
}

export interface ICreateClientFl {
  lastname: string;
  firstname: string;
  personalAccountNumber: string;
  phoneNumber: string;
  email: string;
}

export enum EClientType {
  YL = "yl",
  FL = "fl",
}
