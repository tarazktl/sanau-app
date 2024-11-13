import {
  BaseQueryResponse,
  IPagination,
  oFetch,
  PAGE_SIZE,
  TElectricDeviceType,
} from "@/shared";
import { DetailMeterInfo, IReadoutMeter } from "../types/readout-meter-type";
import { TMeterStatus } from "@/entities/meter-structure/types/structureType";
import { SearchField } from "../types/search-field-types";
import {
  IElectricReadout,
  IWarmReadout,
  IWaterReadout,
  IGasReadout,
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
  meterIds,
  meterType,
  page,
  parameterValue,
  timeType,
  dateFrom,
  deviceTypes,
  dateTo,
}: {
  meterIds: string[];
  meterType: TElectricDeviceType | string;
  page: number;
  parameterValue: string;
  timeType: string;
  dateFrom: string;
  dateTo: string;
  deviceTypes: string;
}): Promise<
  BaseQueryResponse<
    IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout
  >
> => {
  return oFetch(
    "readout",
    {
      method: "GET",
    },
    {
      meterIds: [...meterIds],
      meterType,
      page,
      parameterValue,
      timeType,
      dateFrom,
      dateTo,
      size: PAGE_SIZE,
      deviceTypes,
    }
  );
};
// getIntegrationMeters: builder.mutation<
//       any,
//       IMonitorinMeterRequestParam & IPagination
//     >({
//       query: (params) => {
//         const {
//           size,
//           page,
//           dateFrom,
//           dateTo,
//           timeType,
//           meterIds,
//           type,
//           meterType,
//           parameterValue,
//         } = params;
//         return {
//           url:
//             type === 'electric'
//               ? `read-data/get-integration`
//               : `read-data/get-integration/${type}`,
//           method: 'POST',
//           body: {
//             size,
//             parameterValue,
//             page,
//             dateFrom,
//             dateTo,
//             timeType,
//             meterIds,
//             meterType,
//           },
//         };
//       },
//     }),

export const getReadoutIntegration = async (credentials: {
  size: number;
  page: number;
  dateFrom: string;
  dateTo: string;
  timeType: string;
  meterIds: string[];
  type: string;
  meterType: TElectricDeviceType | string;
  parameterValue: string;
}): Promise<
  BaseQueryResponse<
    IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout
  >
> => {
  return oFetch("read-data/get-integration", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: credentials
  });
};
