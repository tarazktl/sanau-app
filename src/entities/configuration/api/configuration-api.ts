// import { baseApi } from '@/shared/store';
// import { ISuccessStatusResponce } from '@/shared/types/ISuccessStatusResponce';
// import { IConfigType, IMeterGroupType } from '../types';

import { getBaseApi } from "@/shared";
import { IConfigType, IMeterConfig } from "../types/configuration-type";

// export const configApi = baseApi.injectEndpoints({
//   endpoints(builder) {
//     return {
//       getConfig: builder.query<IConfigType[], string>({
//         query: (type) => {
//           return {
//             url: `/admin-system/group/meter/list`,
//             params: {
//               type,
//             },
//           };
//         },
//         providesTags: [{ type: 'MeterGroupList', id: 'LIST' }],
//       }),
//       updateConfig: builder.mutation<
//         ISuccessStatusResponce,
//         {
//           icon?: string;
//           key: string;
//           title: string;
//           type: string;
//         }
//       >({
//         query: ({ icon = 'map', key, title, type }) => ({
//           url: `/admin-system/group/meter/edit`,
//           method: 'POST',
//           body: {
//             icon,
//             key,
//             title,
//             type,
//           },
//         }),
//       }),
//       reorderConfig: builder.mutation<
//         any,
//         { parentKey: string | null; childKey: string }[]
//       >({
//         query: (body) => ({
//           url: `/admin-system/group/meter/save`,
//           method: 'POST',
//           body,
//         }),
//         invalidatesTags: [
//           { type: 'MeterGroupList', id: 'LIST' },
//           { type: 'MonitorStructure', id: 'LIST' },
//           { type: 'ConcentratorStructure', id: 'LIST' },
//           { type: 'Structure', id: 'LIST' },
//         ],
//       }),
//       getDevices: builder.query<{ id: string; description: string }[], string>({
//         query: (type) => ({
//           url: `/admin-system/get/device-type`,
//           params: {
//             type,
//           },
//         }),
//       }),
//       getGroupById: builder.mutation<
//         {
//           icon: string;
//           title: string;
//           type: string;
//         },
//         string
//       >({
//         query: (key) => ({
//           url: `/admin-system/group/meter/find/by/key`,
//           method: 'POST',
//           body: {
//             key,
//           },
//         }),
//       }),
//       getAllMetersInGroup: builder.query<
//         IMeterGroupType[],
//         {
//           title: string;
//           type: string;
//           deviceType: string;
//         }
//       >({
//         query: (params) => ({
//           url: `/admin-system/group/meter/find/by/key`,
//           params,
//         }),
//         providesTags: [{ type: 'MeterGroupType', id: 'LIST' }],
//       }),
//       updateAllMetersInGroup: builder.mutation<
//         any,
//         {
//           groupId: string;
//           childId: string[];
//         }
//       >({
//         query: (body) => ({
//           url: `/admin-system/group/meter/add-meters`,
//           method: 'POST',
//           body,
//         }),
//       }),

//       deleteMeterInGroup: builder.mutation<any, string>({
//         query: (id) => ({
//           url: `/admin-system/group/delete/meter`,
//           method: 'POST',
//           params: {
//             id,
//           },
//         }),
//         invalidatesTags: [{ type: 'MeterGroupList', id: 'LIST' }],
//       }),
//       deleteMeterGroup: builder.mutation<any, string>({
//         query: (key) => ({
//           url: `/admin-system/group/meter/delete`,
//           method: 'POST',
//           body: {
//             key,
//           },
//         }),
//         invalidatesTags: [
//           { type: 'MeterGroupList', id: 'LIST' },
//           { type: 'MonitorStructure', id: 'LIST' },
//           { type: 'ConcentratorStructure', id: 'LIST' },
//           { type: 'Structure', id: 'LIST' },
//         ],
//       }),
//       createConfigGroup: builder.mutation<
//         { key: string },
//         { title: string; type: string; parentId?: string | null }
//       >({
//         query: ({ title, type, parentId }) => {
//           console.log(title, type, parentId);
//           return {
//             url: '/admin-system/group/meter/create',
//             method: 'POST',
//             body: {
//               title,
//               type,
//               parentId: parentId,
//               icon: 'map',
//             },
//           };
//         },
//         invalidatesTags: [
//           { type: 'MeterGroupList', id: 'LIST' },
//           { type: 'MonitorStructure', id: 'LIST' },
//           { type: 'ConcentratorStructure', id: 'LIST' },
//           { type: 'Structure', id: 'LIST' },
//         ],
//       }),
//       updateGroup: builder.mutation<
//         any,
//         {
//           key: string;
//           title: string;
//           parentId?: string | null;
//         }
//       >({
//         query: ({ key, title, parentId }) => ({
//           url: `/admin-system/edit-group-title`,
//           method: 'POST',
//           body: {
//             key,
//             title,
//             parentId,
//           },
//         }),
//         invalidatesTags: [
//           { type: 'MeterGroupList', id: 'LIST' },
//           { type: 'MonitorStructure', id: 'LIST' },
//           { type: 'ConcentratorStructure', id: 'LIST' },
//           { type: 'Structure', id: 'LIST' },
//         ],
//       }),
//     };
//   },
// });

// export const {
//   useUpdateConfigMutation,
//   useReorderConfigMutation,
//   useGetConfigQuery,
//   useGetGroupByIdMutation,
//   useUpdateAllMetersInGroupMutation,
//   useGetAllMetersInGroupQuery,
//   useDeleteMeterGroupMutation,
//   useCreateConfigGroupMutation,
//   useDeleteMeterInGroupMutation,
//   useUpdateGroupMutation,
//   useGetDevicesQuery,
// } = configApi;

// reorderConfig: builder.mutation<
// any,
// { parentKey: string | null; childKey: string }[]
// >({
// query: (body) => ({
//   url: `/admin-system/group/meter/save`,
//   method: 'POST',
//   body,
// }),
// invalidatesTags: [
//   { type: 'MeterGroupList', id: 'LIST' },
//   { type: 'MonitorStructure', id: 'LIST' },
//   { type: 'ConcentratorStructure', id: 'LIST' },
//   { type: 'Structure', id: 'LIST' },
// ],
// }),

export const reorderConfig = async (
  body: { childKey: string; newParentKey: string | null; newOrder: number }[]
): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/reorder", {
    method: "POST",
    body,
  });
};

export const addStructure = async (params: {
  title: string;
  type: string;
  parentId: string | null;
  icon: string;
}): Promise<void> => {
  const { title, type, parentId, icon } = params;
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/create", {
    method: "POST",
    body: {
      title,
      type,
      parentId,
      icon,
    },
  });
};

export const updateStructure = async (params: {
  key: string;
  title: string;
  parentId: string | null;
  icon: string;
}): Promise<void> => {
  const { title, key, parentId, icon } = params;
  const baseApi = await getBaseApi();
  return baseApi("admin-system/edit-group-title", {
    method: "POST",
    body: {
      key,
      title,
      parentId,
      icon,
    },
  });
};

export const deleteStructure = async (key: string): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/delete", {
    method: "POST",
    body: {
      key,
    },
  });
};

export const getStructureList = async (
  type: string
): Promise<IConfigType[]> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/list", {
    method: "GET",
    params: {
      type,
    },
  });
};

export const getDevices = async (
  type: string
): Promise<
  {
    description: string;
    id: string;
  }[]
> => {
  const baseApi = await getBaseApi();
  return baseApi(`admin-system/get/device-type?type=${type}`, {
    method: "GET",
  });
};

export const getAllMetersInStructure = async (params: {
  title: string;
  type: string;
  deviceType: string;
}): Promise<IMeterConfig[]> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/find/by/key", {
    params,
  });
};

export const addMetersToStructure = async (body: {
  groupId: string;
  childId: string[];
}): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/add-meters", {
    method: "POST",
    body: body,
  });
};

export const getGroupById = async (params: {
  id: string;
  deviceType: string;
}): Promise<any> => {
  const baseApi = await getBaseApi();
  return baseApi("concentrator/info-columns", {
    method: "GET",
    params,
  });
};

export const getConcentratorInfoTableData = async (params: {
  id: string;
  deviceType: string;
}): Promise<
  {
    title: string;
    value: string;
  }[]
> => {
  const baseApi = await getBaseApi();
  return baseApi(`concentrator/${params.id}/table-data`, {
    method: "GET",
    params: {
      deviceType: params.deviceType,
    },
  });
};


//upload/group/by/excel?groupId=id form-data:file
export const uploadGroupByExcel = async (params: {
  groupId: string;
  file: File;
}): Promise<void> => {
  const baseApi = await getBaseApi();

  const body = new FormData();
  body.append("file", params.file);

  return baseApi("upload/group/by/excel", {
    method: "POST",
    body,
    params: {
      groupId: params.groupId,
    },
  });
};
