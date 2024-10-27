"use client";

import { TReactFC } from "@/shared";
import {
  Group,
  Stack,
  Text,
  rem,
  Box,
  MantineStyleProps,
  StyleProp,
} from "@mantine/core";
import { IconUpload, IconPhoto, IconX } from "@tabler/icons-react";
import {
  Dropzone,
  DropzoneProps,
  IMAGE_MIME_TYPE,
  MIME_TYPES,
} from "@mantine/dropzone";

interface FileDropzoneProps extends Partial<DropzoneProps> {
  onFileChange: (files: File) => void;
  width?: StyleProp<React.CSSProperties["width"]>;
  height?: StyleProp<React.CSSProperties["height"]>;
  label?: string;
  hasText?: boolean;
  text?: string;
  icon?: React.ReactNode;
  
}

export const FileDropzone: TReactFC<FileDropzoneProps> = ({
  onFileChange,
  width = 100,
  height = 130,
  accept,
  hasText = false,
  text = "Перетащите картинку сюда или нажмите, чтобы выбрать",
  label,
  icon = (
    <IconPhoto
      style={{
        width: rem(32),
        height: rem(32),
        color: "var(--mantine-color-dimmed)",
      }}
      stroke={1.5}
    />
  ),
  ...props
}) => {
  const onDrop = (files: File[]) => {
    onFileChange(files[0]);
  };

  return (
    <Box>
      {label && (
        <Text fw={500} fz={12} mb={5}>
          {label}
        </Text>
      )}
      <Dropzone
        onDrop={onDrop}
        multiple={false}
        accept={accept}
        onReject={(files) => console.log("rejected files", files)}
        maxSize={5 * 1024 ** 2}
        px="xs"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: rem(8),
          border: "1px dashed var(--mantine-color-dimmed)",
          backgroundColor: props.disabled
            ? "var(--mantine-color-gray-1)"
            : "var(--mantine-color-gray-0)",
          cursor: "pointer",
        }}
        w={width}
        h={height}
        {...props}
      >
        <Stack
          justify="center"
          align="center"
          gap={0}
          mih={220}
          style={{ pointerEvents: "none" }}
        >
          <Dropzone.Accept>
            <IconUpload
              style={{
                width: rem(32),
                height: rem(32),
                color: "var(--mantine-color-blue-6)",
              }}
              stroke={1.5}
            />
          </Dropzone.Accept>
          <Dropzone.Reject>
            <IconX
              style={{
                width: rem(32),
                height: rem(32),
                color: "var(--mantine-color-red-6)",
              }}
              stroke={1.5}
            />
          </Dropzone.Reject>
          <Dropzone.Idle>{icon}</Dropzone.Idle>
          {hasText && (
            <Text size="xs" c="dimmed" inline mt={7} ta="center">
              {text}
            </Text>
          )}
        </Stack>
      </Dropzone>
    </Box>
  );
};
