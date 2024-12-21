import { baseApi } from "@/shared";
import { IServiceStatus } from "../types/service-status";
import { IMetersDashboardInfo, IUserDashboardInfo } from "../types/main-counts";

export const getServiceStatus = async (): Promise<IServiceStatus[]> => {
  return baseApi("meter-status");
};

export const updateServiceStatus = async (
  serviceId: string
): Promise<IServiceStatus> => {
  return baseApi(`meter-status/edit/${serviceId}`, {
    method: "PUT",
  });
};

export const getMetersCount = async (): Promise<IMetersDashboardInfo> => {
  return baseApi("meter-count");
};

export const getUsersCount = async (): Promise<IUserDashboardInfo[]> => {
  return baseApi("user-count");
};
