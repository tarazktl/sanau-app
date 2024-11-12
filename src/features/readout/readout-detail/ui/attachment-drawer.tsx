import { TReactFC } from "@/shared";
import { Button, Drawer, Grid, Group } from "@mantine/core";
import { useDrawerStore } from "../lib/drawer-store";
import { AttachmentFilterHeader } from "./attachment-filter-header";
import { IconPlus } from "@tabler/icons-react";
import { useQueryState } from "nuqs";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { match } from "ts-pattern";
import { ImageTable } from "./image-table";
import { DocumentTable } from "./file-table";
import { openAppModal } from "@/features/modal/open-app-modal";

export const MeterAttachmentDrawer: TReactFC = () => {
  const { opened, close } = useDrawerStore();

  const [attachmentType] = useQueryState(ATTACHMENT_TYPE, {
    defaultValue: "image",
  });

  const onUploadAttachment = () => {
    openAppModal("modal-id-add-attachment", {
      title: "Добавить вложение",
      innerProps: {},
    });
  };

  return (
    <>
      <Drawer
        size="xl"
        position="right"
        opened={opened}
        onClose={close}
        title="Вложений для счетчика"
      >
        <Grid mb="sm">
          <Grid.Col span="auto">
            <AttachmentFilterHeader />
          </Grid.Col>
          <Grid.Col span="content">
            <Button
              onClick={onUploadAttachment}
              leftSection={<IconPlus size={20} />}
            >
              Добавить
            </Button>
          </Grid.Col>
        </Grid>
        {match(attachmentType)
          .with("image", () => {
            return <ImageTable />;
          })
          .otherwise(() => {
            return <DocumentTable />;
          })}
      </Drawer>
    </>
  );
};
