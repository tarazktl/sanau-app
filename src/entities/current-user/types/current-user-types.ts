import { IPrivileges } from '@/shared/types';

export type TUserRole =
  | "ROLE_USER"
  | "ROLE_ADMIN"
  | "ROLE_GLOBAL"
  | "ROLE_OPERATOR"
  | "ROLE_LEGAL";

export const FULL_ACCESS_ROLES: TUserRole[] = ["ROLE_ADMIN", "ROLE_GLOBAL"];

export type ICurrentUser = {
  fathersname: string;
  firstname: string;
  id: string;
  lastname: string;
  newPassword: string | null;
  oldPassword: string | null;
  phoneNumber: string;
  role?: TUserRole;
  privileges: IPrivileges[];
};

export type ProfileUserHistory = {
  access: string;
  failedAttempt: number;
  ipAddress: string;
  time: Date;
};
