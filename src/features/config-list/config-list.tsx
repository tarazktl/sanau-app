import { addMetersToStructure, uploadGroupByExcel } from "@/entities/configuration/api/configuration-api";
import { IMeterConfig } from "@/entities/configuration/types/configuration-type";
import {
  SELECTED_METER,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { Button, FileButton, Grid, Space } from "@mantine/core";
import { IconPlus, IconUpload } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useRef, useState } from "react";
import { DeviceTypeSelect } from "./ui/device-type-select";
import { MeterSearch } from "./ui/meter-search";
import { MeterTable } from "./ui/meter-table";

export const ConfigList: TReactFC = () => {
  const { meterType } = useParams();
  const resetRef = useRef<() => void>(null);

  const queryClient = useQueryClient();

  const [selectedRecords, setSelectedRecords] = useState<IMeterConfig[]>([]);

  const [selectedStructure] = useQueryState(SELECTED_METER, {
    defaultValue: "",
  });

  const onSetSelectedRecords = (records: IMeterConfig[]) => {
    setSelectedRecords(records);
  };

  const { mutate: uploadGroupByExcelMutation, isPending: isUploadGroupByExcelPending } = useMutation({
    mutationKey: ["upload-group-by-excel"],
    mutationFn: uploadGroupByExcel,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "upload-group-by-excel",
        notificationProps: {
          title: "Успешно",
          message: "Счетчики загружены",
        },
      });

      queryClient.invalidateQueries({
        queryKey: ["configStructure-edit", meterType],
      });

      window.location.reload();
    },

    onError: (error) => {
      showErrorNotification({
        updateId: "upload-group-by-excel",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось загрузить счетчики",
        },
      });
    },
  });

  const { mutate } = useMutation({
    mutationKey: ["add-meters"],
    mutationFn: addMetersToStructure,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "add-meters",
        notificationProps: {
          title: "Успешно",
          message: "Счетчики добавлены",
        },
      });

      queryClient.invalidateQueries({
        queryKey: ["configStructure-edit", meterType],
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "add-meters",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось добавить счетчики",
        },
      });
    },
  });

  const handleSubmit = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "add-meters",
        title: "Добавление",
        message: "Добавление счетчиков",
      },
    });

    await mutate({
      groupId: selectedStructure,
      childId: selectedRecords.map((record) => record.id),
    });
  };


  const clearFile = () => {
    resetRef.current?.();
  };

  const handleUploadGroupByExcel = async (file: File | null) => {
    if (!file) return;

    showLoadingNotification({
      notificationProps: {
        id: "upload-group-by-excel",
        title: "Загрузка",
        message: "Загрузка счетчиков",
      },
    });

    await uploadGroupByExcelMutation({
      groupId: selectedStructure,
      file,
    });
    clearFile();
  };

  return (
    <>
      <Grid>
        <Grid.Col span="auto">
          <DeviceTypeSelect />
        </Grid.Col>
        <Grid.Col span="content">
          <Button
            leftSection={<IconPlus size={18} />}
            onClick={handleSubmit}
            disabled={!selectedRecords.length && !selectedStructure}
          >
            Добавить
          </Button>
        </Grid.Col>
        <Grid.Col span="content">
          <FileButton resetRef={resetRef}  onChange={handleUploadGroupByExcel}>
            {(props) => (
              <Button
                color="blue"
                leftSection={<IconUpload size={18} />}
                {...props}
                disabled={!selectedStructure || isUploadGroupByExcelPending}

              >
                Загрузить из Excel
              </Button>
            )}
          </FileButton>
        </Grid.Col>
      </Grid>
      <Space h="md" />
      <MeterSearch />
      <Space h="sm" />
      <MeterTable setSelectedRecordsParent={onSetSelectedRecords} />
    </>
  );
};
