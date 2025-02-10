"use client";

import { ContextModalProps } from "@mantine/modals";

import { MODAL_ID_CREATE_METER, MODAL_ID_UPDATE_METER } from "@/shared/global-id/modal-id.constants";
import { parseAsInteger, useQueryState } from "nuqs";
import {
  SELECTED_METER,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { useForm } from "@mantine/form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  Box,
  Button,
  Checkbox,
  Grid,
  Group,
  InputBase,
  NumberInput,
  Select,
  Stack,
  Stepper,
  TextInput,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useEffect, useState } from "react";
import {
  getMeterDetailWithFolderMetedId,
  getPersonalAccount,
  updateMeterDetail,
  updatePersonalAccountInMeter,
} from "@/entities/meter-management/api/device-meter-api";
import { IMaskInput } from "react-imask";
import { MeterDetailType } from "@/entities/meter-management/types/meter-detail-type";

export interface UpdateMeterProps {
  onClose?: () => void;
  meterId?: string;
}

export const NOT_NUMBER_REGEXP = /^[a-zA-ZА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі '-]*$/;

export const EMAIL_REGEXP = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type UpdateMeterModalProps = {
  formProps?: UpdateMeterProps;
};

export const legalTypeOptions = [
  { value: "INDIVIDUAL_ENTITY", label: "Физ.лицо" },
  { value: "LEGAL_ENTITY", label: "Юр.лицо" },
];

function UpdateMeterModalComponent({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<UpdateMeterModalProps>) {
  const closeModal = () => context.closeModal(modalId);

  const { formProps } = innerProps;
  const queryClient = useQueryClient();

  const [createdMeterId, setCreatedMeterId] = useState<string | null>(null);

  const [deviceType, setDeviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const [active, setActive] = useState(0);
  const nextStep = () =>
    setActive((current) => (current < 2 ? current + 1 : current));
  const prevStep = () =>
    setActive((current) => (current > 0 ? current - 1 : current));

  const [pageNumber, setPageNumber] = useQueryState(
    "pageNumber",
    parseAsInteger.withDefault(1)
  );

  const [searchValue, setSearchValue] = useQueryState("searchValue", {
    defaultValue: "",
  });
  const [searchType, setSearchType] = useQueryState("searchType", {
    defaultValue: "title",
  });

  const [selectedMeter, setSelectedMeter] = useQueryState(SELECTED_METER, {
    defaultValue: "",
  });

  const { mutate: update } = useMutation({
    mutationKey: ["update-meter"],
    mutationFn: updateMeterDetail,
    onSuccess: ({ id }) => {
      // setCreatedMeterId(id);
      nextStep();
      queryClient.invalidateQueries({
        queryKey: [
          "meter-table-data",
          deviceType,
          selectedMeter,
          searchValue,
          searchType,
          pageNumber,
        ],
      });
      showSuccessNotification({
        updateId: "update-meter",
        notificationProps: {
          title: "Счетчик обновлен",
          message: "Счетчик успешно обновлен",
        },
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "update-meter",
        notificationProps: {
          title: "Ошибка обновления счетчика",
          message: error.message ?? "Не удалось обновить счетчик",
        },
      });
    },
  });

  const { mutate: updatePersonalAccount } = useMutation({
    mutationKey: ["update-personal-account"],
    mutationFn: updatePersonalAccountInMeter,
    onSuccess: ({ id }) => {
      showSuccessNotification({
        updateId: "update-personal-account",
        notificationProps: {
          title: "Лицевой счет обновлен",
          message: "Лицевой счет успешно обновлен",
        },
      });
      queryClient.invalidateQueries({
        queryKey: [
          "meter-table-data",
          deviceType,
          selectedMeter,
          searchValue,
          searchType,
          pageNumber,
        ],
      });
      closeModal();
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "update-personal-account",
        notificationProps: {
          title: "Ошибка обновления лицевого счета",
          message: error.message ?? "Не удалось обновить лицевой счет",
        },
      });
    },
  });

  const { data } = useQuery({
    queryKey: ["readout-meter-detail", formProps?.meterId],
    queryFn: () =>
      getMeterDetailWithFolderMetedId({
        deviceTypeCode: deviceType ?? "",
        meterId: formProps?.meterId ?? "",
      }),
    enabled: !!formProps?.meterId,
  });

  const { data: personalAccountData } = useQuery({
    queryKey: ["personal-account", formProps?.meterId],
    queryFn: () =>
      getPersonalAccount({
        id: formProps?.meterId ?? "",
        deviceTypeCode: deviceType ?? "",
      }),
    enabled: !!formProps?.meterId,
  });

  const onClose = () => {
    closeModal();
  };

  const form = useForm<{
    createdAt: Date | null;
    deviceTypeCode: string;
    ip: string;
    lastCheck: Date | null;
    manufacturer: string | null | undefined;
    organization: string | null | undefined;
    port: number;
    serial: string;
  }>({
    initialValues: {
      createdAt: null,
      deviceTypeCode: "",
      ip: "",
      lastCheck: null,
      manufacturer: "",
      organization: "",
      port: 0,
      serial: "",
    },
  });

  useEffect(() => {
    if (data) {
      form.setValues({
        serial: data.serial ?? "",
        createdAt: data.createdAt ? new Date(data.createdAt) : null,
        deviceTypeCode: data.deviceTypeCode ?? "",
        ip: data.ip ?? "",
        lastCheck: data.lastCheck ? new Date(data.lastCheck) : null,
        manufacturer: data.manufacturer ?? "",
        organization: data.organization ?? "",
        port: data.port ? data.port : 0,
      });
    }
  }, [data]);

  useEffect(() => {
    if (personalAccountData) {
      personalAccountForm.setValues({
        city: personalAccountData.city ?? "",
        deviceType: personalAccountData.deviceType ?? "",
        district: personalAccountData.district ?? "",
        email: personalAccountData.email ?? "",
        fathersname: personalAccountData.fathersname ?? "",
        firstname: personalAccountData.firstname ?? "",
        flat: personalAccountData.flat ?? "",
        house: personalAccountData.house ?? "",
        lastname: personalAccountData.lastname ?? "",
        meterId: personalAccountData.meterId ?? "",
        meterType: personalAccountData.meterType ?? "",
        organizationName: personalAccountData.organizationName ?? "",
        personalAccountNumber: personalAccountData.personalAccountNumber ?? "",
        phoneNumber: personalAccountData.phoneNumber ?? "",
        position: personalAccountData.position ?? "",
        roleName: personalAccountData.roleName ?? "",
        street: personalAccountData.street ?? "",
        legalType:
          personalAccountData.roleName === "ROLE_LEGAL"
            ? "LEGAL_ENTITY"
            : "INDIVIDUAL_ENTITY",
      });
    }
  }, [personalAccountData]);

  const personalAccountForm = useForm({
    initialValues: {
      city: "",
      deviceType: "",
      district: "",
      email: "",
      fathersname: "",
      firstname: "",
      flat: "",
      house: "",
      lastname: "",
      meterId: "",
      meterType: "",
      organizationName: "",
      personalAccountNumber: "",
      phoneNumber: "",
      position: "",
      roleName: "",
      street: "",
      legalType: "INDIVIDUAL_ENTITY" as "INDIVIDUAL_ENTITY" | "LEGAL_ENTITY",
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    showLoadingNotification({
      notificationProps: {
        id: formProps?.meterId ? "update-meter" : "create-meter",
        title: formProps?.meterId ? "Обновление счетчика" : "Создание счетчика",
        message: formProps?.meterId
          ? "Счетчик обновляется..."
          : "Счетчик создается...",
      },
    });

    const { createdAt, lastCheck, ...rest } = values;

    if (formProps?.meterId) {
      await update({
        id: formProps?.meterId,
        deviceTypeCode: deviceType ?? "",
        body: {
          ...rest,
          createdAt: createdAt?.toISOString(),
          lastCheck: lastCheck?.toISOString(),
        },
      });
    }
  });

  const handlePersonalAccountSubmit = personalAccountForm.onSubmit((values) => {
    showLoadingNotification({
      notificationProps: {
        id: formProps?.meterId
          ? "update-personal-account"
          : "create-personal-account",
        title: formProps?.meterId
          ? "Обновление лицевого счета"
          : "Создание лицевого счета",
        message: formProps?.meterId
          ? "Лицевой счет обновляется..."
          : "Лицевой счет создается...",
      },
    });

    const { firstname, lastname, fathersname, legalType, ...rest } = values;

    try {
      if (formProps?.meterId) {
        updatePersonalAccount({
          ///personalAccountId: formProps?.meterId,
          body: {
            ...rest,
            firstname: firstname,
            lastname: lastname,
            fathersname: fathersname,
            roleName: legalType === "LEGAL_ENTITY" ? "ROLE_LEGAL" : "ROLE_USER",
          },
          id: formProps?.meterId,
          deviceTypeCode: "dlms-uspd",
        });
        return;
      }
    } catch (e) {
      console.log(e);
    }
  });

  // const dateParserKzFormat = (dateString: string) =>
  // 	parse(dateString, 'dd-MM-yyyy', new Date());

  return (
    <Box mih={430}>
      <Stepper active={active} onStepClick={setActive}>
        <Stepper.Step
          label="Шаг 1"
          description={
            formProps?.meterId ? "Редактирование счетчика" : "Создание счетчика"
          }
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Grid mb="lg">
              <Grid.Col span={6}>
                <Stack gap="sm">
                  <TextInput
                    disabled
                    label={data?.isNetwork ? "Сетевой адрес" : "Серийный номер"}
                    placeholder={
                      data?.isNetwork
                        ? "Введите сетевой адрес"
                        : "Введите серийный номер"
                    }
                    {...form.getInputProps("serial")}
                  />
                  <TextInput
                    label="Тип устройства"
                    value={data?.deviceTypeCode ?? ""}
                    disabled
                  />
                  <TextInput
                    disabled
                    label="IP-адрес"
                    placeholder="Введите IP-адрес"
                    {...form.getInputProps("ip")}
                  />
                  <NumberInput
                    hideControls
                    label="Порт"
                    placeholder="Введите порт"
                    {...form.getInputProps("port")}
                  />
                </Stack>
              </Grid.Col>
              <Grid.Col span={6}>
                <Stack gap="sm">
                  <DateInput
                    popoverProps={{
                      withinPortal: true,
                      zIndex: 100000,
                    }}
                    //dateParser={dateParserKzFormat}
                    valueFormat="DD-MM-YYYY"
                    label="Дата создания"
                    placeholder="Выберите дату создания"
                    {...form.getInputProps("createdAt")}
                    disabled
                  />
                  <DateInput
                    popoverProps={{
                      withinPortal: true,
                      zIndex: 100000,
                    }}
                    maxDate={new Date()}
                    valueFormat="DD-MM-YYYY"
                    label="Дата последней проверки"
                    placeholder="Выберите дату последней проверки"
                    {...form.getInputProps("lastCheck")}
                  />

                  <TextInput
                    label="Производитель"
                    placeholder="Введите производителя"
                    {...form.getInputProps("manufacturer")}
                  />
                  <TextInput
                    label="Организация, настроившая сбор"
                    placeholder="Введите организацию"
                    {...form.getInputProps("organization")}
                  />
                </Stack>
              </Grid.Col>
            </Grid>
            <Group justify="flex-end">
              <Button type="submit" w={200} variant="primary">
                {formProps?.meterId ? "Сохранить" : "Создать"}
              </Button>
            </Group>
          </Box>
        </Stepper.Step>
        <Stepper.Step
          label="Шаг 2"
          description={
            personalAccountData
              ? "Редактирование лицевого счета"
              : "Создание лицевого счета"
          }
          style={{
            height: "100%",
          }}
        >
          <Box
            component="form"
            onSubmit={handlePersonalAccountSubmit}
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 0,
            }}
          >
            <TextInput
              mb="sm"
              required
              label="Номер лицевого счета"
              placeholder="Введите номер лицевого счета"
              {...personalAccountForm.getInputProps("personalAccountNumber")}
            />

            <Grid columns={12} mb="sm">
              <Grid.Col span={4}>
                <NotNumberTextInput
                  mask={/^[^\d]*$/}
                  label="Фамилия"
                  required
                  placeholder="Введите фамилию"
                  {...personalAccountForm.getInputProps("lastname")}
                  value={personalAccountForm.values.lastname}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <NotNumberTextInput
                  //everything but the number
                  mask={/^[^\d]*$/}
                  label="Имя"
                  required
                  placeholder="Введите имя"
                  {...personalAccountForm.getInputProps("firstname")}
                  value={personalAccountForm.values.firstname}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <NotNumberTextInput
                  mask={/^[^\d]*$/}
                  label="Отчество"
                  placeholder="Введите отчество"
                  {...personalAccountForm.getInputProps("fathersname")}
                  value={personalAccountForm.values.fathersname}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <PersonalPhoneInput
                  mask="+{7} (000) 000-00-00"
                  placeholder="+7 (777) 777-77-77"
                  label="Телефон"
                  {...personalAccountForm.getInputProps("phoneNumber")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Email"
                  placeholder="Введите email"
                  {...personalAccountForm.getInputProps("email")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  data={legalTypeOptions}
                  placeholder="Выберите тип лица"
                  label="Тип лица"
                  {...personalAccountForm.getInputProps("legalType")}
                />
              </Grid.Col>

              {personalAccountForm.values.legalType === "LEGAL_ENTITY" && (
                <>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Организация"
                      placeholder="Введите организацию"
                      {...personalAccountForm.getInputProps("organizationName")}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Должность"
                      placeholder="Введите должность"
                      {...personalAccountForm.getInputProps("position")}
                    />
                  </Grid.Col>
                </>
              )}
              <Grid.Col span={6}>
                <TextInput
                  label="Город"
                  placeholder="Введите город"
                  {...personalAccountForm.getInputProps("city")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Район"
                  placeholder="Введите район"
                  {...personalAccountForm.getInputProps("district")}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <TextInput
                  label="Улица"
                  placeholder="Введите улицу"
                  {...personalAccountForm.getInputProps("street")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Номер дома"
                  {...personalAccountForm.getInputProps("house")}
                  placeholder="Введите номер дома"
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Номер квартиры"
                  {...personalAccountForm.getInputProps("flat")}
                  placeholder="Введите номер квартиры"
                />
              </Grid.Col>
            </Grid>
            <Group justify="flex-end">
              <Button type="submit" w={200} variant="primary">
                Сохранить
              </Button>
            </Group>
          </Box>
        </Stepper.Step>
      </Stepper>
    </Box>
  );
}

const PersonalPhoneInput = InputBase.withProps({
  mask: "+{7} ({7}00) 000-00-00",
  component: IMaskInput,
});

const IinInput = InputBase.withProps({
  mask: "000000000000",
  component: IMaskInput,
});

const BinInput = InputBase.withProps({
  mask: "000000000000",
  component: IMaskInput,
});

const NotNumberTextInput = InputBase.withProps({
  mask: NOT_NUMBER_REGEXP,
  component: IMaskInput,
});

// const EmailInput = InputBase.withProps({
//   component: IMaskInput,
//   mask: EMAIL_REGEXP,
// });

export const UpdateMeterModal = {
  id: MODAL_ID_UPDATE_METER,
  Component: UpdateMeterModalComponent,
} as const;
