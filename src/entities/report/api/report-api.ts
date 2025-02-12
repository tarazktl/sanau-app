import { getBaseApi } from "@/shared";
import {
  DownloadReportParam,
  IConcentrator,
  IReportMeter,
  IReportType,
} from "../types/report-type";

export const getMeter = async (type: string): Promise<IReportMeter[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`admin-system/group/meter/search-group`, {
    method: "GET",
    params: {
      type,
    },
  });
};

// Функция для получения отчетов
export const getReports = async (type: string): Promise<IReportType[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`record/read/group`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    params: {
      type,
    },
  });
};

export const getConcentrators = async (): Promise<IConcentrator[]> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/all/concentrators?text=", {
    method: "GET",
  });
};

export const downloadReport = async (
  body: DownloadReportParam
): Promise<Blob> => {
  const baseApi = await getBaseApi();
  const res = baseApi(`record/read/group`, {
    method: "POST",
    body,
    responseType: "blob",
  });

  return res;
};
