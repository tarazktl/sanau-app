import {
  baseApi,
  BaseQueryResponse,
  IPagination,
  oFetch,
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
  meterId: string;
  searchText: string;
  searchField: SearchField;
  meterStatus: TMeterStatus;
} & IPagination): Promise<BaseQueryResponse<IReadoutMeter>> => {
  return oFetch(
    "admin-system/group/meter/united/meter/by/key/search",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      field: searchField,
      query: searchText,
      key: meterId,
      status: meterStatus,
      page,
      size: PAGE_SIZE,
    }
  );
};

export const getAllReadoutMeterIds = async ({
  meterId,
  status,
}: {
  meterId: string;
  status: TMeterStatus;
}): Promise<string[]> => {
  return oFetch(
    "admin-system/group/meter/ids/by-parent-key",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      uuid: meterId,
      status,
    }
  );
};

export const getMeterInfo = async (
  meterId: string,
  type: TElectricDeviceType
): Promise<DetailMeterInfo> => {
  return oFetch(
    "read-data/info",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      id: meterId,
      type: type,
    }
  );
};

export const getMeterInfoByMeterIds = async (
  meterIds: string
): Promise<IReadoutMeter[]> => {
  return oFetch(
    "admin-system/id/by-meter",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      meterIds: meterIds,
    }
  );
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
  return baseApi("readout/token", {
    method: "GET",
    params: {
      token: meterIdsToken,
    },
  });
};
