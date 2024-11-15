import { oFetch } from "@/shared";
import { IReportMeter, IReportType } from "../types/report-type";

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
