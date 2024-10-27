"use client";

import {
  IMAGE_MIME_TYPE,
  MIME_TYPES,
  MS_EXCEL_MIME_TYPE,
  MS_WORD_MIME_TYPE,
  PDF_MIME_TYPE,
} from "@mantine/dropzone";

export const fileAcceptTypes = [
  IMAGE_MIME_TYPE,
  PDF_MIME_TYPE,
  MS_WORD_MIME_TYPE,
  MS_EXCEL_MIME_TYPE,
  MIME_TYPES.mp4,
  MIME_TYPES.avif,
];

export const videoAcceptTypes = [MIME_TYPES.mp4];
