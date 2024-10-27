export interface IPrivileges {
  id?: number | string;
  name?: string;
}
export interface IAccessTemplate {
  id: string | number;
  name: string;
  createdAt: string | Date;
  privileges: IPrivileges[];
}
