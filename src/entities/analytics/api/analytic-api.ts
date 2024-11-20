import { baseApi } from "@/shared";
import {
  IAnalyticAllMeters,
  IAnalyticChart,
  IAnalyticsDataType,
  IAnalyticsParamType,
  IAnalyticsTopMeters,
} from "../types";

export const getAnalytics = async (
  params: IAnalyticsParamType
): Promise<IAnalyticsDataType> => {
  return baseApi("admin-system/analytic/minmax-data-info", {
    method: "GET",
    params,
  });
};

export const getTopMeters = async (
  params: IAnalyticsParamType
): Promise<IAnalyticsTopMeters> => {
  return baseApi("admin-system/analytic/top-meters", {
    method: "GET",
    params,
  });
};

export const getAllMeters = async (
  params: IAnalyticsParamType
): Promise<IAnalyticAllMeters> => {
  return baseApi("admin-system/analytic/all-meter-types-data", {
    method: "GET",
    params,
  });
};

export const getChart = async (
  params: IAnalyticsParamType
): Promise<IAnalyticChart> => {
  return baseApi("admin-system/analytic/graph-info", {
    method: "GET",
    params,
  });
};

export const checkStatus = async (
  params: IAnalyticsParamType
): Promise<{ status: boolean }> => {
  return baseApi("admin-system/analytic/status", {
    method: "GET",
    params,
  });
};
