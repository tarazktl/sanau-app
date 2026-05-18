import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_CREATE_METER
} from "@/shared/global-id/modal-id.constants";
import {
  Alert,
  Box,
  Button,
  Group,
  PasswordInput,
  Select,
  Stack,
  TextInput
} from "@mantine/core";

import { useForm, zodResolver } from "@mantine/form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

import {
  getAlphaMeterTypes,
  getConnectionTypes,
  updateMeter
} from "@/entities/meter-management/api/device-meter-api";
import { useFolderStructureTreeStore } from "@/entities/meter-management/lib/config-structure-tree";
import {
  CreateMeterType
} from "@/entities/meter-management/types/meter-management-type";
import {
  TReactFC,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { useSubscription } from "react-stomp-hooks";

interface WsSocketResponse {
  message: string;
  status: string;
  time: string;
  token: string | null;
  topic: string;
}
export interface CreateMeterProps {
  data: CreateMeterType;
}

const periodTypeOptions = [
	{ value: 'legacy', label: 'До 2013 (legacy)' },
	{ value: 'modern', label: 'После 2013 (modern)' },
];

const createMeterFormSchema = (options: {
	serial: boolean;
	deviceId: boolean;
	ip: boolean;
	port: boolean;
	password: boolean;
	type: boolean;
	periodType: boolean;
	connectionType: boolean;
}) =>
	z
		.object({
			alphaType: z.string().optional(),
			periodType: z.string().optional(),
			connectionType: z.string().optional(),
			deviceId: z.string().optional(),
			deviceTypeCode: z.string().optional(),
			folderId: z.string().optional(),
			ip: z.string().optional(),
			password: z.string().optional(),
			port: z.string().optional(),
			serial: z.string().optional(),
			type: z.string().optional(),
		})
		.superRefine((values, ctx) => {
			const isEmpty = (value?: string) => !value || value.trim().length === 0;

			if (options.serial && isEmpty(values.serial)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["serial"],
					message: "Введите серийный номер",
				});
			}
			if (options.deviceId && isEmpty(values.deviceId)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["deviceId"],
					message: "Введите идентификатор устройства",
				});
			}
			if (options.ip && isEmpty(values.ip)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["ip"],
					message: "Введите IP-адрес",
				});
			}
			if (options.port && isEmpty(values.port)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["port"],
					message: "Введите порт",
				});
			}
			if (options.password && isEmpty(values.password)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["password"],
					message: "Введите пароль",
				});
			}
			if (options.type && isEmpty(values.type)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["type"],
					message: "Выберите тип счетчика",
				});
			}
			if (options.periodType) {
				const allowed = new Set(["legacy", "modern"]);
				if (!values.periodType || !allowed.has(values.periodType)) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ["periodType"],
						message: "Выберите период производства",
					});
				}
			}
			if (options.connectionType && values.alphaType !== "AS220") {
				if (isEmpty(values.connectionType)) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ["connectionType"],
						message: "Выберите тип соединения",
					});
				}
			}
		});

export type CreateMeterModalProps = {
  formProps?: CreateMeterProps;
};
function CreateMeterModalComponent({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<CreateMeterModalProps>) {
  const closeModal = () => context.closeModal(modalId);
  const { data } = innerProps.formProps || {};
  const [deviceTypeCode] = useQueryState("deviceType");

  const {
    alphaType,
    connectionType,
    deviceId,
    folderId,
    ip,
    password,
    port,
    serial,
    type,
  } = data || {};

  const { addNode, updateNodeInTree } = useFolderStructureTreeStore();

  const onClose = () => {
    closeModal();
  };

  const queryClient = useQueryClient();

  if (!innerProps.formProps?.data) {
    return null;
  }

  return (
    <CreateMeterModalForm onClose={onClose} formProps={innerProps.formProps} />
  );
}

export const CreateMeterModalForm: TReactFC<{
  formProps: CreateMeterProps;
  onClose: () => void;
}> = ({ formProps, onClose }) => {
  const {
    alphaType,
    periodType,
    connectionType,
    deviceId,
    folderId,
    ip,
    password,
    port,
    serial,
    type,
    deviceTypeCode,
  } = formProps.data || {};

  const validationSchema = useMemo(
    () =>
      createMeterFormSchema({
        serial: !!serial,
        deviceId: !!deviceId,
        ip: !!ip,
        port: !!port,
        password: !!password,
        type: !!type,
        periodType: !!periodType,
        connectionType: !!connectionType,
      }),
    [serial, deviceId, ip, port, password, type, periodType, connectionType]
  );

  const form = useForm({
    initialValues: {
      alphaType: "",
      periodType: "",
      connectionType: "",
      deviceId: "",
      deviceTypeCode: deviceTypeCode,
      folderId: "",
      ip: "",
      password: "",
      port: "",
      serial: "",
      type: "",
    },
    validate: (values) => zodResolver(validationSchema)(values),
  });

  const { data: alphaMeterTypes } = useQuery({
    queryKey: ["alphaMeterTypes"],
    queryFn: getAlphaMeterTypes,
    enabled: deviceTypeCode === "alpha",
  });

  const [socketData, setSocketData] = useState<WsSocketResponse | null>(null); // Declare socketData state variable and setSocketData function
  const [subscribed, setSubscribed] = useState(false);

  const queryClient = useQueryClient();

  const { data: connectionTypes } = useQuery({
    queryKey: ["connectionTypes", form.values.alphaType],
    queryFn: () => getConnectionTypes({ alphaType: form.values.alphaType }),
    //enabled: form.values.alphaType === "AS220",
  });

  const {
    mutate: updateMeterMutation,
    isSuccess,
    isPending,
  } = useMutation({
    mutationKey: ["CreateMeter"],
    mutationFn: updateMeter,
    onSuccess: (data: any) => {
      showSuccessNotification({
        updateId: "create-meter",
        notificationProps: {
          title: "Успешно",
          message: socketData?.message ?? "Счетчик создан",
        },
      });
      queryClient.invalidateQueries({
        queryKey: ["rootStructureMeters", deviceTypeCode],
      });

      onClose();
    },
    onError: (error) => {
      setSubscribed(false);
      showErrorNotification({
        updateId: "create-meter",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось создать счетчик",
        },
      });
    },
  });

  useSubscription(
    subscribed ? [`/topic/${form.values.ip}:${form.values.port}`] : [],
    (message) => {
      console.log(message);
      setSocketData(JSON.parse(message.body) as WsSocketResponse);
    }
  );

  console.log("socketData = ", socketData);

  // Для однофазных счётчиков на gprs/dlms-otan/dlms-otan-dynamic — только прямое подключение
  const isSinglePhaseDirectOnly =
    form.values.type === "ONE_PHASE" &&
    ["gprs", "dlms-otan", "dlms-otan-dynamic"].includes(deviceTypeCode ?? "");

  useEffect(() => {
    if (isSinglePhaseDirectOnly && connectionType) {
      form.setFieldValue("connectionType", "DIRECT");
    }
  }, [isSinglePhaseDirectOnly]);

  const handleSubmit = form.onSubmit(async (values) => {
    showLoadingNotification({
      notificationProps: {
        id: "create-meter",
        title: "Создание счетчика",
        message: socketData?.message ?? "Пожалуйста, подождите...",
      },
    });

    setSubscribed(true);

    if (deviceTypeCode === "network") {
      await updateMeterMutation({
        folderId: formProps.data.folderId,
      });
    } else {
      await updateMeterMutation({
        ...values,
        folderId: formProps.data.folderId,
      });
    }
  });

  useEffect(() => {
    if (!socketData) return;

    if (socketData.status === "200") {
      showLoadingNotification({
        updateId: "create-meter",
        notificationProps: {
          message: socketData?.message,
        },
      });
    }
    if (socketData.status === "409") {
      showErrorNotification({
        updateId: "create-meter",
        notificationProps: {
          message: "Счетчик не найден",
        },
      });
    }
    if (socketData.status === "201") {
      showSuccessNotification({
        updateId: "add-meter-uspd",
        notificationProps: {
          message: "Счетчик успешно добавлен",
        },
      });
    }
  }, [socketData]);

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {deviceTypeCode === "network" && (
        <Alert color="red">
          Запустите обновление данных базовых станций и подключенных счетчиков в
          сети LoRaWAN, чтобы получить актуальную информацию о состоянии
          устройств, их активности и переданных данных.
        </Alert>
      )}
      <Stack mb="md" gap="xs">
        {serial && (
          <TextInput
            label="Серийный номер"
            
            withAsterisk
            placeholder="Введите серийный номер"
            {...form.getInputProps("serial")}
          />
        )}
        {deviceId && (
          <TextInput
            label={deviceTypeCode === "gprs" ? "Серийный номер счетчика " : "Идентификатор устройства"}
            placeholder={deviceTypeCode === "gprs" ? "Введите серийный номер счетчика" : "Введите идентификатор устройства"}
            withAsterisk
            {...form.getInputProps("deviceId")}
          />
        )}
        {ip && (
          <TextInput
            label="IP-адрес"
            
            withAsterisk
            placeholder="Введите IP-адрес"
            {...form.getInputProps("ip")}
          />
        )}
        {port && (
          <TextInput
            label="Порт"
            
            withAsterisk
            placeholder="Введите порт"
            {...form.getInputProps("port")}
          />
        )}
        {password && (
          <PasswordInput
            label="Пароль"
            
            withAsterisk
            placeholder="Введите пароль"
            {...form.getInputProps("password")}
          />
        )}
        {type && (
          <Select
            label="Тип счетчика по фазе"
            withAsterisk
            placeholder="Выберите тип счетчика"
            data={[
              {
                value: "ONE_PHASE",
                label: "Однофазный",
              },
              {
                value: "THREE_PHASE",
                label: "Трехфазный",
              },
            ]}
            {...form.getInputProps("type")}
          />
        )}
        {
          periodType && (
            <Select
            label="Период производства"
            withAsterisk
            placeholder="Выберите период"
            
            data={periodTypeOptions}
            {...form.getInputProps('periodType')}
          />
          )
        }
        {alphaType && (
          <Select
            label="Тип счетчика Alpha "
            withAsterisk
            placeholder="Выберите тип счетчика"
            data={alphaMeterTypes?.types.map((type) => ({
              label: type,
              value: type,
            }))}
            {...form.getInputProps("alphaType")}
          />
        )}
        {connectionType && form.values.alphaType !== "AS220" && (
          <Select
            label="Тип соединения"
            withAsterisk
            placeholder="Выберите тип соединения"
            data={connectionTypes?.connectionTypes ? connectionTypes?.connectionTypes.map((type) => ({
              label: type.text,
              value: type.name,
            })) : []}
            disabled={isSinglePhaseDirectOnly}
            {...form.getInputProps("connectionType")}
          />
        )}
      </Stack>
      <Group justify="flex-end">
        <Button type="button" variant="default" onClick={onClose}>
          Отменить
        </Button>
        <Button type="submit" loading={isPending}>
          {isPending ? "Создание..." : "Создать"}
        </Button>
      </Group>
    </Box>
  );
};

export const CreateMeterModal = {
  id: MODAL_ID_CREATE_METER,
  Component: CreateMeterModalComponent,
} as const;
