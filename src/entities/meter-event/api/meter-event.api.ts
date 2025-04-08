import { BaseQueryResponse } from "@/shared";
import { getBaseApi } from "@/shared/api/fetch-instance";
import { MeterEvent } from "../types/meter-event.type";

// export const getMeterTableData = async ({
//     deviceTypeCode,
//     folderId,
//     page,
//     size,
//     searchText,
//     searchType,
//   }: {
//     deviceTypeCode: string;
//     folderId: string;
//     page: number;
//     size: number;
//     searchText: string;
//     searchType: string;
//   }): Promise<BaseQueryResponse<any, "content">> => {
//     const baseApi = await getBaseApi();
//     return baseApi(`meter/table-data`, {
//       method: "GET",
//       params: {
//         folderId,
//         pageNumber: page,
//         pageSize: size,
//         searchText,
//         searchType,
//         deviceTypeCode,
//       },
//     });
//   };

// Пример запроса:
// GET /api/v1/event?deviceType=uspd&meterId=d10ff0cd-e6f5-44ac-a53a-e32ce09f1115&page=0&size=10

// 📤 Пример успешного ответа (200 OK):


// {
//   "content": [
//     {
//       "id": "6141c302-f974-430d-bb7a-aea36e37d864",
//       "deviceName": "77987",
//       "meterId": "d10ff0cd-e6f5-44ac-a53a-e32ce09f1115",
//       "deviceType": "uspd",
//       "login": "Система",
//       "fixedAt": "2025-04-07T14:06:40.001",
//       "action": "Показание снято (суточное)",
//       "status": true,
//       "details": "Снято показание: 2.49 кВт·ч"
//     }
//   ],
//   "pageable": {
//     "pageNumber": 0,
//     "pageSize": 10
//   },
//   "totalPages": 1,
//   "totalElements": 1,
//   "last": true,
//   "size": 10,
//   "number": 0,
//   "numberOfElements": 1,
//   "first": true,
//   "empty": false
// }
  

export const getMeterEvent = async ({
  deviceType,
  meterId,
  page,
  size,

}: {
  deviceType: string;
  meterId: string;
  page: number;
  size: number;
}): Promise<BaseQueryResponse<MeterEvent, "content">> => {
  const baseApi = await getBaseApi();
  return baseApi(`event`, {
    method: "GET",
    params: {
      deviceType,
      meterId,
      page,
      size,
    },
  });
};
