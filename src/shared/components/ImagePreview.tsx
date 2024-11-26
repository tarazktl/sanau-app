"use client";

import {
  ActionIcon,
  Box,
  Card,
  Image as MantineImage,
  FileButton,
  UnstyledButton,
} from "@mantine/core";
import { useHover } from "@mantine/hooks";
import { IconTrash, IconUpload } from "@tabler/icons-react";

import Image from "next/image";

import { useRef } from "react";

export interface ImageFilePreviewProps {
  onDeleteFile?: () => void;
  url: string | null;
  onChangeFile: (file: File | null) => void;
  width?: number;
  height?: number;
  isEditable?: boolean;
  onSelectPhoto?: () => void;
  accept?: string;
}

export function ImagePreview({
  onDeleteFile,
  url,
  onChangeFile,
  width = 60,
  height = 78,
  isEditable = true,
  accept,
}: ImageFilePreviewProps) {
  const { hovered, ref } = useHover();

  const resetRef = useRef<() => void>(null);

  const clearFile = () => {
    resetRef.current?.();
  };

  const onChange = (file: File | null) => {
    onChangeFile(file);
    clearFile();
  };

  if (!isEditable) {
    return (
      <Card
        className="image-preview-non-editable"
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          borderRadius: "sm",
          overflow: "hidden",
          maxHeight: height,
          maxWidth: width,
          minHeight: height,
          minWidth: width,
          cursor: "pointer",
        }}
      >
        <MantineImage
          radius="sm"
          alt={""}
          component={Image}
          width={width}
          height={height}
          mih={height}
          miw={width}
          src={url}
          content="cover"
        />
      </Card>
    );
  }

  return (
    <Box ref={ref} pos="relative" className="image-preview">
      {hovered && (
        <ActionIcon
          className="image-preview-action-icon"
          size="sm"
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            backgroundColor: "var(--mantine-color-red-6)",
            color: "white",
            padding: "2px 4px",
            zIndex: 10000,
          }}
          color="white"
          onClick={onDeleteFile}
        >
          <IconTrash size={20} />
        </ActionIcon>
      )}
      <FileButton accept={accept} resetRef={resetRef} onChange={onChange}>
        {(props) => (
          <Card
            style={{
              position: "relative",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "sm",
              overflow: "hidden",
              cursor: "pointer",
              // opacity: hovered ? 0.7 : 1,
              maxHeight: height,
              maxWidth: width,
              minHeight: height,
              minWidth: width,
            }}
            component={UnstyledButton}
            {...props}
          >
            <MantineImage
              radius="sm"
              alt={""}
              component={Image}
              width={width}
              height={height}
              mih={height}
              miw={width}
              src={url}
              content="cover"
            />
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
                <IconUpload size={20} />
              </Box>
            )}
          </Card>
        )}
      </FileButton>
    </Box>
  );
}
