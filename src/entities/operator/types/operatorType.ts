import { IPrivileges } from "@/shared/types/access-template";

export interface ICreateOperator {
  login?: string;
  position?: string;
  email?: string;
  fathersname?: string;
  firstname?: string;
  lastname?: string;
  phoneNumber?: string;
  privileges: IPrivileges[];
}

export interface IUpdateOperator extends ICreateOperator {
  id: string;
}
export interface IOperator extends IUpdateOperator {
  fullName: string;
  createdAt: string;
  status: "active" | "inactive";
}

export interface IOperatorPermissionGroup {
  electric: IOperatorGroup[];
  gas: IOperatorGroup[];
  water: IOperatorGroup[];
  warm: IOperatorGroup[];
}

export interface IOperatorGroup {
  key: string;
  title: string;
  type: string;
}

export interface IOperatorGroupParsed {
  id: string;
  title: string;
  type: string;
}
