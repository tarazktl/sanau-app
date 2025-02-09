export type ICurrentUser = {
  fathersname: string;
  firstname: string;
  id: string;
  lastname: string;
  newPassword: string | null;
  oldPassword: string | null;
  phoneNumber: string;
};

export type ProfileUserHistory = {
  access: string;
  failedAttempt: number;
  ipAddress: string;
  time: Date;
};
