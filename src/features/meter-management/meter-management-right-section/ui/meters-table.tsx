import {
  activateMeter,
  deactivateMeter,
  getMeterTableColumns,
  getMeterTableData,
} from "@/entities/meter-management/api/device-meter-api";
import {
  formatDateWithTime,
  OptionsMenuButton,
  PAGE_SIZE,
  SELECTED_METER,
  showLoadingNotification,
  showSuccessNotification,
  showErrorNotification,
  StyledDataTable,
  TReactFC,
  useQueryParam,
} from "@/shared";
import { useDebouncedValue } from "@mantine/hooks";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { parseAsInteger, useQueryState } from "nuqs";
import { Checkbox, Menu, Switch, Text, ThemeIcon } from "@mantine/core";
import { title } from "process";
import { openAppModal } from "@/features/modal/open-app-modal";
import { UpdateMeterModal } from "@/widgets/modals/update-meter-modal/update-meter-modal";
import {
  IconCheck,
  IconCircleCheck,
  IconCircleX,
  IconEdit,
  IconInfoCircle,
  IconX,
  IconXboxX,
} from "@tabler/icons-react";
import { MODAL_ID_COEF_TRANSFORM } from "@/shared/global-id/modal-id.constants";
import { useMeterStore } from "../lib/meter-store";

export const MetersTable: TReactFC = () => {
  const key = "meters-table-columns";

  const {
    openedMeterInfoDrawer,
    openedMeterInfoDrawerId,
    setOpenedMeterInfoDrawer,
    setOpenedMeterInfoDrawerId,
  } = useMeterStore();
  const [deviceType, setDeviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const [pageNumber, setPageNumber] = useQueryState(
    "pageNumber",
    parseAsInteger.withDefault(1)
  );

  const [searchValue, setSearchValue] = useQueryState("searchValue", {
    defaultValue: "",
  });

  const [debouncedValue] = useDebouncedValue(searchValue, 300);

  const { data: meterTableColumns } = useQuery({
    queryKey: ["meter-table-columns", deviceType],
    queryFn: () => getMeterTableColumns({ deviceTypeCode: deviceType }),
  });

  const [selectedMeter, setSelectedMeter] = useQueryState(SELECTED_METER, {
    defaultValue: "",
  });

  const [searchType, setSearchType] = useQueryState("searchType", {
    defaultValue: "title",
  });

  const queryClient = useQueryClient();

  const {
    data: meterTableData,
    isFetching,
    isLoading,
  } = useQuery({
    queryKey: [
      "meter-table-data",
      deviceType,
      selectedMeter,
      debouncedValue,
      searchType,
      pageNumber,
    ],
    queryFn: () =>
      getMeterTableData({
        deviceTypeCode: deviceType,
        folderId: selectedMeter,
        page: pageNumber,
        size: PAGE_SIZE,
        searchText: debouncedValue,
        searchType: searchType,
      }),
    enabled: deviceType.length > 0 && selectedMeter.length > 0,
  });

  const { mutate: toggleMeterMutation } = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      active
        ? activateMeter({ id, deviceTypeCode: deviceType })
        : deactivateMeter({ id, deviceTypeCode: deviceType }),
    onSuccess: (data) => {
      console.log(data);
      showSuccessNotification({
        updateId: "toggle-meter",
        notificationProps: {
          title: "Статус счетчика изменен",
        },
      });
      queryClient.invalidateQueries({
        queryKey: [
          "meter-table-data",
          deviceType,
          selectedMeter,
          debouncedValue,
          searchType,
          pageNumber,
        ],
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "toggle-meter",
        notificationProps: {
          title: "Ошибка при изменении состояния счетчика",
          message: error.message ?? "Не удалось изменить состояние счетчика",
        },
      });
    },
  });

  const handleToggleMeter = async (id: string, active: boolean) => {
    showLoadingNotification({
      notificationProps: {
        id: "toggle-meter",
        title: "Изменение состояния счетчика",
        message: "Пожалуйста, подождите...",
      },
    });
    await toggleMeterMutation({ id, active });
  };

  return (
    <StyledDataTable
      storeColumnsKey={key}
      records={meterTableData?.content ?? []}
      columns={[
        ...(meterTableColumns?.map((column: any) => ({
          title: column.title,
          //   draggable: true,
          //   toggleable: true,
          accessor: column.accessor,
          render: (record: any) => {
            if (column.accessor === "createdAt") {
              return (
                <Text size="xs">
                  {record[column.accessor] &&
                    formatDateWithTime(record[column.accessor], {
                      showTime: true,
                    })}
                </Text>
              );
            }
            if (column.accessor === "active") {
              return (
                <>
                  {record[column.accessor] ? (
                    <IconCircleCheck color="green" size={18} />
                  ) : (
                    <IconCircleX color="red" size={18} />
                  )}
                </>
              );
            }

            if (column.accessor === "phaseMain") {
              return (
                <>
                  <Checkbox
                    checked={record.phaseMain ?? false}
                    //label="Активен"
                    onChange={() => {
                      openAppModal(MODAL_ID_COEF_TRANSFORM, {
                        title: "Коэффициент трансформации",
                        innerProps: {
                          formProps: {
                            id: record.id,
                            phaseCoeff1: record.phaseCoeff1,
                            phaseCoeff2: record.phaseCoeff2,
                            isMain: record.phaseMain,
                          },
                        },
                      });
                    }}
                  />
                </>
              );
            }

            return <Text size="xs">{record[column.accessor]}</Text>;
          },
        })) ?? []),
        {
          accessor: "personalAccountNumber-active",
          title: "Привязан",
          render: ({ personalAccountNumber }) => {
            return (
              <Text size="xs">
                {personalAccountNumber ? (
                  <IconCircleCheck color="green" size={18} />
                ) : (
                  <IconXboxX color="red" size={18} />
                )}
              </Text>
            );
          },
        },
        {
          accessor: "actions-menu",
          title: "Действия",
          render: ({ id, active }) => {
            return (
              <OptionsMenuButton
                menuItems={
                  <>
                    <Menu.Item
                      key="info-meter"
                      leftSection={<IconInfoCircle size={18} />}
                      onClick={() => {
                        setOpenedMeterInfoDrawerId(id);
                        setOpenedMeterInfoDrawer(true);
                      }}
                    >
                      Информация
                    </Menu.Item>
                    <Menu.Item
                      key="edit-meter"
                      onClick={() => {
                        openAppModal(UpdateMeterModal.id, {
                          title: "Редактирование счетчика",
                          innerProps: {
                            formProps: {
                              meterId: id,
                            },
                          },
                        });
                      }}
                      leftSection={<IconEdit size={18} />}
                    >
                      Редактировать
                    </Menu.Item>
                    <Menu.Item
                      key="activate-meter"
                      disabled={active}
                      leftSection={<IconCircleCheck size={18} />}
                      onClick={() => handleToggleMeter(id, true)}
                    >
                      Активировать
                    </Menu.Item>

                    <Menu.Item
                      key="deactivate-meter"
                      disabled={!active}
                      leftSection={<IconCircleX size={18} />}
                      onClick={() => handleToggleMeter(id, false)}
                    >
                      Деактивировать
                    </Menu.Item>
                  </>
                }
              />
            );
          },
        },
      ]}
      totalRecords={meterTableData?.totalElements}
      recordsPerPage={PAGE_SIZE}
      page={pageNumber}
      noRecordsText={!deviceType ? "Выберите устройство" : "Нет данных"}
      style={{
        height: "calc(100vh - 200px)",
      }}
      withBorder
      setPage={setPageNumber}
      fetching={isFetching || isLoading}
      onPageChange={(page) => {
        setPageNumber(page);
      }}
      //   onRowClick={({ record }) => {
      //     openAppModal(CreateMeterModal.id, {
      //       innerProps: {
      //         formProps: {
      //           meterId: record.id,
      //         },
      //       },
      //     });
      //   }}
    />
  );
};
