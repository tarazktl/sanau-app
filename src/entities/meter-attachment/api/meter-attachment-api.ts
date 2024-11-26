import { oFetch } from "@/shared";
import { BASE_PATH, PAGE_SIZE } from "@/shared/constants";
import { BaseQueryResponse } from "@/shared/types";
import { MeterAttachment } from "../types/meter-attachment-type";

// Функция для загрузки фотографии
export const uploadPhoto = async (credentials: {
  file: File;
  id: string;
  dateTime: string | null;
  total: number | null;
}): Promise<MeterAttachment> => {
  const { file, id, dateTime, total } = credentials;

  const body = new FormData();
  body.append("file", file);

  const params = { id, dateTime, total };
  const controller = new AbortController();

  return oFetch(
    `reading/upload`,
    {
      signal: controller.signal,
      method: "POST",

      body,
    },
    params
  );
};

// Функция для загрузки документа
export const uploadDocument = async (credentials: {
  file: File;
  id: string;
  dateTime: string | null;
  name: string;
}): Promise<MeterAttachment> => {
  const { file, id, dateTime, name } = credentials;

  const body = new FormData();
  body.append("file", file);

  const params = { id, dateTime, name };

  const controller = new AbortController();

  return oFetch(
    `reading/upload/document`,
    {
      signal: controller.signal,
      method: "POST",

      body,
    },
    params
  );
};

// Функция для получения фотографий
export const getAttachments = async (params: {
  id: string;
  page: number;
  fromDate: string | null;
  toDate: string | null;
  type: "img" | "document";
}): Promise<BaseQueryResponse<MeterAttachment, "content">> => {
  return oFetch(
    `reading/get`,
    {
      method: "GET",
    },
    {
      ...params,
      size: PAGE_SIZE,
    }
  );
};

// Функция для удаления фотографии
export const deleteAttachment = async (credentials: {
  id: string;
}): Promise<MeterAttachment> => {
  const { id } = credentials;

  return oFetch(
    `reading/delete`,
    {
      method: "DELETE",
    },
    {
      id,
    }
  );
};
