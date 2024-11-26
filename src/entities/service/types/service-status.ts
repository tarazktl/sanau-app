import { TServiceType } from "@/shared";

export interface IServiceStatus {
  active: boolean;
  id: string;
  name: string;
  nameEn: string;
  nameRu: string;
  type: TServiceType;
}
