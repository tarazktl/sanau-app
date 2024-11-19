import { baseApi, oFetch } from "@/shared";
import {
  DownloadReportParam,
  IConcentrator,
  IReportMeter,
  IReportType,
} from "../types/report-type";

export const getMeter = async (type: string): Promise<IReportMeter[]> => {
  return oFetch(
    `admin-system/group/meter/search-group`,
    {
      method: "GET",
    },
    {
      type,
    }
  );
};

// Функция для получения отчетов
export const getReports = async (type: string): Promise<IReportType[]> => {
  return oFetch(
    `record/read/group`,
    {
      method: "GET",
    },
    {
      type,
    }
  );
};

export const getConcentrators = async (): Promise<IConcentrator[]> => {
  return baseApi("admin-system/all/concentrators?text=", {
    method: "GET",
  });
};

export const downloadReport = async (
  body: DownloadReportParam
): Promise<Blob> => {
  const res = baseApi(`record/read/group`, {
    method: "POST",
    body,
    responseType: "blob",
  });

  return res;
};
