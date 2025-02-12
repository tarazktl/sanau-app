import {
  createMeter,
  getMeterTableColumns,
} from "@/entities/meter-management/api/device-meter-api";
import {
  SELECTED_METER,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
  useQueryParam,
} from "@/shared";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { MetersTable } from "./ui/meters-table";
import { MeterSearch } from "./ui/meter-search";
import { Button, Grid } from "@mantine/core";
import { MeterSearchTypeSelect } from "./ui/meter-search-type-select";
import { IconPlus } from "@tabler/icons-react";
import { openAppModal } from "@/features/modal/open-app-modal";
import { MODAL_ID_CREATE_METER } from "@/shared/global-id/modal-id.constants";
import { MeterInfoDrawer } from "./ui/meter-info-drawer";

export const MeterManagementRightSection: TReactFC = () => {
  const [deviceType, setDeviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const [selectedMeter, setSelectedMeter] = useQueryState(SELECTED_METER, {
    defaultValue: "",
  });

  const {
    mutate: createMeterMutation,
    isSuccess,
    isPending,
  } = useMutation({
    mutationKey: ["CreateMeter"],
    mutationFn: createMeter,
    onSuccess: (data) => {
      console.log("data", data);

      showSuccessNotification({
        updateId: "create-meter",
        notificationProps: {
          title: "Успешно",
          message: "Шаблон счетчика создан",
        },
      });

      openAppModal(MODAL_ID_CREATE_METER, {
        title: "Создание счетчика",
        innerProps: {
          formProps: {
            data: data,
          },
        },
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "create-meter",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось создать шаблон счетчика",
        },
      });
    },
  });

  const handleSubmit = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "create-meter",
        title: "Создание шаблона счетчика",
        message: "Пожалуйста, подождите...",
      },
    });

    await createMeterMutation({
      deviceTypeCode: deviceType,
      folderId: selectedMeter,
    });
  };

  return (
    <>
      <Grid mb="md">
        <Grid.Col span="auto">
          <MeterSearch />
        </Grid.Col>
        <Grid.Col span="content">
          <MeterSearchTypeSelect />
        </Grid.Col>
        <Grid.Col span="content">
          <Button
            disabled={!deviceType || !selectedMeter}
            onClick={handleSubmit}
            leftSection={<IconPlus size={18} />}
          >
            Добавить ПУ
          </Button>
        </Grid.Col>
      </Grid>
      <MeterInfoDrawer
        
      />
      <MetersTable />
    </>
  );
};
