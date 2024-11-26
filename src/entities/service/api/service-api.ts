import { oFetch } from "@/shared";
import { IServiceStatus } from "../types/service-status";

export const getServiceStatus = async (): Promise<IServiceStatus[]> => {
  return oFetch("meter-status/statuses", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export const updateServiceStatus = async (
  serviceId: string
): Promise<IServiceStatus> => {
  return oFetch(`meter-status/edit/${serviceId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
  });
};
