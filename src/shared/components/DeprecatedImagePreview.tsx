"use client";

import { TReactFC } from "@/shared";
import {
  ActionIcon,
  Box,
  Card,
  Group,
  Image as MantineImage,
  Stack,
  FileButton,
  Button,
  UnstyledButton,
  Text,
  MantineRadius,
  Loader,
} from "@mantine/core";
import { useHover } from "@mantine/hooks";
import {
  IconEdit,
  IconReload,
  IconTrash,
  IconUpload,
} from "@tabler/icons-react";
import Image from "next/image";
import { useRef, useState } from "react";
export interface IImageFilePreviewProps {
  label?: string;
  onDeleteFile?: () => void;
  url: string;
  onChangeFile?: (file: File) => void;
  width?: number | string;
  height?: number | string;
  isEditable?: boolean;
  onSelectPhoto?: () => void;
  radius?: MantineRadius;
  loading?: boolean;
}

export const DeprecatedImagePreview: TReactFC<IImageFilePreviewProps> = ({
  onDeleteFile,
  url,
  onChangeFile,
  width = 100,
  height = 130,
  isEditable = true,
  onSelectPhoto,
  label,
  radius = "sm",
  loading,
}) => {
  const { hovered, ref } = useHover();

  const resetRef = useRef<() => void>(null);

  const clearFile = () => {
    resetRef.current?.();
  };

  const onChange = (file: File | null) => {
    if (!file) return;

    onChangeFile && onChangeFile(file);
    clearFile();
  };

  if (!isEditable) {
    return (
      <Box>
        {label && (
          <Text fw={500} fz={12} mb={5}>
            {label}
          </Text>
        )}
        <Card
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            borderRadius: "sm",
            overflow: "hidden",
            width: "100%",
            maxHeight: height,
            minHeight: height,
            minWidth: width,
            cursor: "pointer",
            background: "transparent",
          }}
        >
          <MantineImage
            radius={radius}
            alt={url}
            component={Image}
            src={url}
            fit="cover"
            fill
            style={{
              transition: "opacity 0.2s",
              width: "100%",
            }}
            fallbackSrc={"/images/default-avatar.png"}
          />
        </Card>
      </Box>
    );
  }

  return (
    <Box>
      {label && (
        <Text fw={500} fz={12} mb={5}>
          {label}
        </Text>
      )}

      <FileButton resetRef={resetRef} onChange={onChange}>
        {(props) => (
          <Card
            component={UnstyledButton}
            ref={ref}
            withBorder
            style={{
              position: "relative",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "sm",
              overflow: "hidden",
              cursor: "pointer",
              // opacity: hovered ? 0.7 : 1,
              width: "100%",
              maxHeight: height,

              minHeight: height,
              minWidth: width,
            }}
            {...props}
          >
            <MantineImage
              radius={radius}
              alt={url}
              component={Image}
              style={{
                transition: "opacity 0.2s",
                width: "100%",
              }}
              fill
              src={url}
              fit="cover"
              fallbackSrc={"/images/default-female-user.jpg"}
            />
            {loading && (
              <Box
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  backgroundColor: "rgba(0, 0, 0, 0.6)",
                  color: "white",
                  padding: "2px 4px",
                  zIndex: 10,
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Loader size="sm" />
              </Box>
            )}
            {hovered && (
              <Box
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  backgroundColor: "rgba(0, 0, 0, 0.6)",
                  color: "white",
                  padding: "2px 4px",
                  zIndex: 10,
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <IconUpload size={30} />
              </Box>
            )}
          </Card>
        )}
      </FileButton>
    </Box>
  );
};
