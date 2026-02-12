import { getBaseApi } from "@/shared";
import {
  IAnalyticAllMeters,
  IAnalyticChart,
  IAnalyticsDataType,
  IAnalyticsParamType,
  IAnalyticsTopMeters,
  IUnpolledMetersParams,
  IUnpolledMetersResponse,
} from "../types";

export const getAnalytics = async (
  params: IAnalyticsParamType
): Promise<IAnalyticsDataType> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/analytic/minmax-data-info", {
    method: "GET",
    params,
  });
};

export const getTopMeters = async (
  params: IAnalyticsParamType
): Promise<IAnalyticsTopMeters> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/analytic/top-meters", {
    method: "GET",
    params,
  });
};

export const getAllMeters = async (
  params: IAnalyticsParamType
): Promise<IAnalyticAllMeters> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/analytic/all-meter-types-data", {
    method: "GET",
    params,
  });
};

export const getChart = async (
  params: IAnalyticsParamType
): Promise<IAnalyticChart> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/analytic/graph-info", {
    method: "GET",
    params,
  });
};

export const checkStatus = async (
  params: IAnalyticsParamType
): Promise<{ status: boolean }> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/analytic/status", {
    method: "GET",
    params,
  });
};

export const getUnpolledMeters = async (
  params: IUnpolledMetersParams
): Promise<IUnpolledMetersResponse> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/analytic/unpolled-meters", {
    method: "GET",
    params,
  });
};

export const downloadUnpolledMetersExcel = async (
  params: IAnalyticsParamType
): Promise<Blob> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/analytic/unpolled-meters/excel", {
    method: "GET",
    params,
    responseType: "blob",
  });
};
