import {
  SELECTED_METER,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { DeviceTypeSelect } from "./ui/device-type-select";
import { Button, Grid, Space } from "@mantine/core";
import { MeterTable } from "./ui/meter-table";
import { MeterSearch } from "./ui/meter-search";
import { useState } from "react";
import { IMeterConfig } from "@/entities/configuration/types/configuration-type";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addMetersToStructure } from "@/entities/configuration/api/configuration-api";
import { useQueryState } from "nuqs";
import { IconPlus } from "@tabler/icons-react";
import { useParams } from "next/navigation";

export const ConfigList: TReactFC = () => {
  const { meterType } = useParams();

  const queryClient = useQueryClient();

  const [selectedRecords, setSelectedRecords] = useState<IMeterConfig[]>([]);

  const [selectedMeter] = useQueryState(SELECTED_METER, {
    defaultValue: "",
  });

  const onSetSelectedRecords = (records: IMeterConfig[]) => {
    setSelectedRecords(records);
  };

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
      groupId: selectedMeter,
      childId: selectedRecords.map((record) => record.id),
    });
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
            disabled={!selectedRecords.length && !selectedMeter}
          >
            Добавить
          </Button>
        </Grid.Col>
      </Grid>
      <Space h="md" />
      <MeterSearch />
      <Space h="sm" />
      <MeterTable setSelectedRecordsParent={onSetSelectedRecords} />
    </>
  );
};
