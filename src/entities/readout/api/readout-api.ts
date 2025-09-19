import {
  BaseQueryResponse,
  getBaseApi,
  IPagination,
  PAGE_SIZE,
  TElectricDeviceType,
  TMeterType,
} from "@/shared";
import { DetailMeterInfo, IReadoutMeter } from "../types/readout-meter-type";
import { TMeterStatus } from "@/entities/meter-structure/types/structureType";
import { SearchField } from "../types/search-field-types";
import {
  IElectricReadout,
  IWarmReadout,
  IWaterReadout,
  IGasReadout,
  IReadoutFilterToken,
} from "../types";

export const getReadoutMeters = async ({
  meterId,
  searchText,
  searchField,
  meterStatus,
  page,
}: {
  meterId: string | null;
  searchText: string;
  searchField: SearchField;
  meterStatus: TMeterStatus;
} & IPagination): Promise<BaseQueryResponse<IReadoutMeter>> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/united/meter/by/key/search", {
    method: "GET",
    params: {
      field: searchField,
      query: searchText,
      key: meterId || "",
      status: meterStatus,
      page,
      size: PAGE_SIZE,
    },
  });
};

export const getAllReadoutMeterIds = async ({
  meterId,
  status,
}: {
  meterId: string;
  status: TMeterStatus;
}): Promise<string[]> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/ids/by-parent-key", {
    method: "GET",
    params: {
      uuid: meterId || "",
      status,
    },
  });
};

export const getMeterInfo = async (
  meterId: string | null,
  type: TElectricDeviceType
): Promise<DetailMeterInfo> => {
  const baseApi = await getBaseApi();
  return baseApi("read-data/info", {
    method: "GET",
    params: {
      id: meterId || "",
      type: type,
    },
  });
};

export const getMeterInfoByMeterIds = async (
  meterIds: string
): Promise<IReadoutMeter[]> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/id/by-meter", {
    method: "GET",
    params: {
      meterIds: meterIds,
    },
  });
};

export const getReadout = async ({
  meterType,
  page,
  parameterValue,
  timeType,
  dateFrom,
  dateTo,
  token,
  deviceType,
  meterId,
}: {
  meterType: TElectricDeviceType | string;
  page: number;
  parameterValue: string;
  timeType: string;
  dateFrom: string;
  dateTo: string;
  token: string;
  deviceType: string;
  meterId: string | null;
}): Promise<
  BaseQueryResponse<
    IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout
  >
> => {
  const baseApi = await getBaseApi();
  return baseApi("readout", {
    method: "GET",
    params: {
      token,
      meterType,
      page,
      parameterValue,
      timeType,
      dateFrom,
      dateTo,
      deviceType,
      size: PAGE_SIZE,
      meterId,
    },
  });
};

export const getReadoutIntegration = async (credentials: {
  dateFrom: string;
  dateTo: string;
  timeType: string;
  meterIds: string[];
  meterType: TMeterType | string;
  parameterValue: string;
}): Promise<{ token: string }> => {
  const baseApi = await getBaseApi();
  return baseApi("readout/integration", {
    method: "POST",
    params: {
      meterType: credentials.meterType,
    },
    body: {
      meterIds: credentials.meterIds,
      dateFrom: credentials.dateFrom,
      dateTo: credentials.dateTo,
      timeType: credentials.timeType,
      parameterValue: credentials.parameterValue,
    },
  });
};

export const getMeterIdsToken = async ({
  meterIds,
}: {
  meterIds: string[];
}): Promise<{ token: string }> => {
  const baseApi = await getBaseApi();
  return baseApi("readout/token", {
    method: "POST",
    body: {
      meterIds,
    },
  });
};

export const getReadoutFilterToken = async ({
  meterIdsToken,
}: {
  meterIdsToken: string;
}): Promise<{ data: IReadoutFilterToken[] }> => {
  const baseApi = await getBaseApi();
  return baseApi("readout/token", {
    method: "GET",
    params: {
      token: meterIdsToken,
    },
  });
};

export const getPieGraph = async ({
  meterId,
  deviceType,
}: {
  meterId: string;
  deviceType: string;
}): Promise<{
  degreeUA: number;
  degreeUB: number;
  degreeUC: number;
  degreeIA: number;
  degreeIB: number;
  degreeIC: number;
  ua: number;
  ub: number;
  uc: number;
  ia: number;
  ib: number;
  ic: number;
}> => {
  const baseApi = await getBaseApi();
  return baseApi("graph-data/vector", {
    method: "GET",
    params: {
      id: meterId,
      deviceType,
    },
  });
};




export const getReadoutExcel = async ({
  meterType,
  dateFrom,
  dateTo,
  timeType,
  token,
  meterIds,
}: {
  meterType: string;
  dateFrom: string;
  dateTo: string;
  timeType: string;
  token: string;
  meterIds: string[];
}): Promise<Blob> => {
  const baseApi = await getBaseApi();
  return baseApi(`readout/${meterType}/excel`, {
    method: "POST",
    responseType: "blob",
    body: {
      dateFrom,
      dateTo,
      timeType,
      token,
      meterIds,
    },
  });
};
