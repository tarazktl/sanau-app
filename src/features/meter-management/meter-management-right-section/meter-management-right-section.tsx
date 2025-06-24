import {
  createMeter
} from "@/entities/meter-management/api/device-meter-api";
import { openAppModal } from "@/features/modal/open-app-modal";
import {
  SELECTED_METER,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC
} from "@/shared";
import { MODAL_ID_CREATE_METER } from "@/shared/global-id/modal-id.constants";
import { Button, Grid } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { MeterInfoDrawer } from "./ui/meter-info-drawer";
import { MeterSearch } from "./ui/meter-search";
import { MeterSearchTypeSelect } from "./ui/meter-search-type-select";
import { MetersTable } from "./ui/meters-table";

export const MeterManagementRightSection: TReactFC = () => {
  const [deviceType, setDeviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const [selectedStructure, setSelectedMeter] = useQueryState(SELECTED_METER, {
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
      folderId: selectedStructure,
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
        {
          deviceType === 'uspd' || deviceType === 'uspd-meter' ? null :  <Grid.Col span="content">
          <Button
            disabled={!deviceType || !selectedStructure}
            onClick={handleSubmit}
            leftSection={<IconPlus size={18} />}
          >
            Добавить ПУ
          </Button>
        </Grid.Col>
        }
       
      </Grid>
      <MeterInfoDrawer
        
      />
      <MetersTable />
    </>
  );
};
