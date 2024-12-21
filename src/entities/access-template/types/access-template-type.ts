export interface IPrivileges {
  id?: number | string;
  name?: string;
  code?: string;
}
export interface IAccessTemplate {
  id: string | number;
  name: string;
  createdAt: string | Date;
  privileges: IPrivileges[];
}

export interface ICreateAccessTemplate
  extends Omit<IAccessTemplate, "id" | "createdAt"> {}

export interface IUpdateAccessTemplate
  extends Omit<IAccessTemplate, "createdAt"> {}
