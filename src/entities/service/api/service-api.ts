import { getBaseApi } from "@/shared";
import { IServiceStatus } from "../types/service-status";
import { IMetersDashboardInfo, IUserDashboardInfo } from "../types/main-counts";

export const getServiceStatus = async (): Promise<IServiceStatus[]> => {
  const baseApi = await getBaseApi();
  return baseApi("meter-status");
};

export const updateServiceStatus = async (
  serviceId: string
): Promise<{ message: string }> => {
  const baseApi = await getBaseApi();
  return baseApi(`meter-status/edit/${serviceId}`, {
    method: "PUT",
  });
};

export const getMetersCount = async (): Promise<IMetersDashboardInfo> => {
  const baseApi = await getBaseApi();
  return baseApi("meter-count");
};

export const getUsersCount = async (): Promise<IUserDashboardInfo[]> => {
  const baseApi = await getBaseApi();
  return baseApi("user-count");
};
