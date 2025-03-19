import { BaseQueryResponse, getBaseApi, PAGE_SIZE } from "@/shared";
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

export const getReportTypesByMeterType = async (
  meterType: string
): Promise<
  {
    description: string;
    recordId: string;
  }[]
> => {
  const baseApi = await getBaseApi();
  return baseApi(`record`, {
    method: "GET",
    params: {
      type: meterType,
    },
  });
};

export const getDynamicReportColumns = async (
  recordId: string
): Promise<
  {
    accessor: string;
    title: string;
    type: "string" | "number" | "boolean" | "date";
  }[]
> => {
  const baseApi = await getBaseApi();
  return baseApi(`record/table-columns`, {
    method: "GET",
    params: {
      recordId,
    },
  });
};

export const getDynamicReportData = async ({
  recordId,
  page,
  filter,
  sort,
}: {
  recordId: string;
  page: number;
  filter: string;
  sort: string;
}): Promise<BaseQueryResponse<any, "content">> => {
  const baseApi = await getBaseApi();
  return baseApi(`record/table-data`, {
    method: "GET",
    params: {
      recordId,
      page,
      filter,
      sort,
      size: PAGE_SIZE,
    },
  });
};

type ExportReportParam = {
  recordId: string;
  filter: string;
  sort: string;
  selected: string;
};

export const exportReport = async ({
  recordId,
  filter,
  sort,
  selected,
}: ExportReportParam): Promise<Blob> => {
  const baseApi = await getBaseApi();
  return baseApi(`record/table-data/download`, {
    method: "POST",
    responseType: "blob",
    body: {
      recordId,
      filter,
      sort,
      selected,
    },
  });
};
