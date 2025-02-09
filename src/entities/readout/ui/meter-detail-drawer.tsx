import { TElectricDeviceType, TReactFC } from "@/shared/types";
import {
  Drawer,
  Group,
  Stack,
  Title,
  Text,
  Divider,
  Tooltip,
} from "@mantine/core";
import { getMeterInfo } from "../api/readout-api";
import { getMeterInfoByMeterIds } from "../api";
import { useQuery } from "@tanstack/react-query";
import { CustomBadge, formatDateWithTime } from "@/shared";
import { useParams } from "next/navigation";
import {
  IconBattery1,
  IconBattery4,
  IconCircleArrowLeft,
  IconCircleCheck,
  IconCircuitBulb,
  IconMagnet,
  IconToggleLeft,
} from "@tabler/icons-react";
import { IWaterReadout } from "../types";
import { IconAlertTriangle } from "@tabler/icons-react";
import { match, P } from "ts-pattern";

interface IMeterDetailDrawerProps {
  meterId: string;
  opened: boolean;
  onClose: () => void;
}

export const getRenderWaterBatteryStatus = ({
  flowSensorFailureOrAtcAlarm,
  temperatureSensorFaultAlarm,
  waterPipeLeakageFaultAlarm,
  valveFailureAlarm,
  electricityBattery,
  reverseFlowAlarm,
}: IWaterReadout) => {
  if (
    flowSensorFailureOrAtcAlarm ||
    temperatureSensorFaultAlarm ||
    waterPipeLeakageFaultAlarm ||
    valveFailureAlarm ||
    electricityBattery < 20 ||
    reverseFlowAlarm
  ) {
    return <IconAlertTriangle color="red" size={14} />;
  } else {
    return <IconCircleCheck size={16} color="green" />;
  }
};

const renderRelayStatus = (relayUpdatedAt: string, relayStatus: boolean) => {
  return (
    <>
      <Group justify="space-between" wrap="nowrap">
        <Text>Дата и время последнего действия</Text>
        <Text c="dimmed">
          {relayUpdatedAt && formatDateWithTime(relayUpdatedAt)}
        </Text>
      </Group>

      <Group justify="space-between" wrap="nowrap">
        <Text>Текущее состояние реле:</Text>

        <CustomBadge
          label={relayStatus ? "Включено" : "Отключено"}
          color={relayStatus ? "#CCF4B8" : "#FFE8E4"}
          boxColor={relayStatus ? "#58A337" : "#FF4243"}
        />
      </Group>
    </>
  );
};

export const MeterDetailDrawer: TReactFC<IMeterDetailDrawerProps> = ({
  meterId,
  opened,
  onClose,
}) => {
  const { meterType } = useParams();

  const { data: getMeterInfoType } = useQuery({
    queryKey: ["meter-info", meterId],
    queryFn: () => getMeterInfoByMeterIds(meterId),
    select: (data) => data[0],
    enabled: !!meterId,
  });

  console.log(getMeterInfoType?.type);

  const { data: detailMeterInfo } = useQuery({
    queryKey: ["detail-meter-info", meterId],
    queryFn: () =>
      getMeterInfo(meterId, getMeterInfoType?.type as TElectricDeviceType),
    enabled: !!getMeterInfoType,
  });

  return (
    <Drawer
      title={`Информация о приборе учета`}
      opened={opened}
      onClose={onClose}
      position="right"
      size="lg"
    >
      <Stack mb="md">
        <Group justify="space-between" wrap="nowrap">
          <Text>Серийный номер:</Text>
          <Text c="dimmed">
            {getMeterInfoType?.serialNumber ?? getMeterInfoType?.title ?? "-"}
          </Text>
        </Group>
        {meterType === "electric" && (
          <Group justify="space-between" wrap="nowrap">
            <Text>Ip адрес:</Text>
            <Text c="dimmed">{getMeterInfoType?.ip}</Text>
          </Group>
        )}
        <Group justify="space-between" wrap="nowrap">
          <Text>Тип прибора учета:</Text>
          <Text c="dimmed">{getMeterInfoType?.commonType}</Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text>Дата поверки:</Text>
          <Text c="dimmed">
            {detailMeterInfo?.checkTime &&
              formatDateWithTime(detailMeterInfo?.checkTime, {
                useSlashFormat: true,
              })}
          </Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text>Начало эксплуатации</Text>
          <Text c="dimmed">
            {getMeterInfoType?.createdAt &&
              formatDateWithTime(getMeterInfoType?.createdAt, {
                useSlashFormat: true,
              })}
          </Text>
        </Group>
        {meterType === "electric" && (
          <Group justify="space-between" wrap="nowrap">
            <Text>Последнее подключение</Text>
            <Text c="dimmed">
              {getMeterInfoType?.lastTimeConnected &&
                formatDateWithTime(getMeterInfoType?.lastTimeConnected, {
                  useSlashFormat: true,
                })}
            </Text>
          </Group>
        )}
        <Group justify="space-between" wrap="nowrap">
          <Text>Изготовитель</Text>
          <Text c="dimmed">{getMeterInfoType?.manufacturer ?? "-"}</Text>
        </Group>
        {meterType === "electric" && (
          <Group justify="space-between" wrap="nowrap">
            <Text> Особые характеристики </Text>
            <Text c="dimmed">{getMeterInfoType?.specificType ?? "-"}</Text>
          </Group>
        )}

        {match(getMeterInfoType?.type)
          .with("lorawan", () =>
            renderRelayStatus(
              detailMeterInfo?.relayUpdatedAt ?? "",
              detailMeterInfo?.relayStatus ?? false
            )
          )
          .with("gprs", () =>
            renderRelayStatus(
              detailMeterInfo?.relayUpdatedAt ?? "",
              detailMeterInfo?.relayStatus ?? false
            )
          )
          .with("uspdMeter", () =>
            renderRelayStatus(
              detailMeterInfo?.relayUpdatedAt ?? "",
              detailMeterInfo?.relayStatus ?? false
            )
          )
          .with("alpha-meter", () =>
            renderRelayStatus(
              detailMeterInfo?.relayUpdatedAt ?? "",
              detailMeterInfo?.relayStatus ?? false
            )
          )
          .otherwise(() => null)}

        {meterType === "electric" && (
          <Group justify="space-between" wrap="nowrap">
            <Text>Автосчитывание</Text>
            <Text c="dimmed">{detailMeterInfo?.avtoCounter}</Text>
          </Group>
        )}
        {meterType === "water" && (
          <>
            <Group justify="space-between" wrap="nowrap">
              <Text>Показание:</Text>
              <Text c="dimmed">{getMeterInfoType?.waterIndication ?? "-"}</Text>
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text>Мощность сигнала:</Text>
              <Text c="dimmed">{getMeterInfoType?.signalIntensity ?? "-"}</Text>
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text> Датчик хола</Text>
              {getMeterInfoType?.temperatureSensorFaultAlarm ? (
                <Tooltip label={`Ошибка датчика температуры`}>
                  <IconCircuitBulb color={"red"} />
                </Tooltip>
              ) : (
                <IconCircuitBulb color="green" />
              )}
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text>Переключатель резервного питания</Text>
              {getMeterInfoType?.temperatureSensorFaultAlarm ? (
                <Tooltip label={`Ошибка датчика температуры`}>
                  <IconBattery1 color={"red"} />
                </Tooltip>
              ) : (
                <IconToggleLeft color="green" />
              )}
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text>Сильные магнитные помехи</Text>
              {getMeterInfoType?.waterPipeLeakageFaultAlarm ? (
                <Tooltip label={`Ошибка магнитных помех`}>
                  <IconMagnet color={"red"} />
                </Tooltip>
              ) : (
                <IconMagnet color={"green"} />
              )}
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text>Неисправность клапана</Text>
              {getMeterInfoType?.valveFailureAlarm ? (
                <Tooltip label={`Ошибка клапана`}>
                  <IconCircuitBulb color={"red"} />
                </Tooltip>
              ) : (
                <IconCircuitBulb color={"green"} />
              )}
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text>Заряд батареи</Text>
              {getMeterInfoType?.electricityBattery ? (
                getMeterInfoType?.electricityBattery <= 40 ? (
                  <Tooltip
                    style={{
                      cursor: "pointer",
                      zIndex: 1000,
                    }}
                    label={`Заряд батареи: ${getMeterInfoType?.electricityBattery}%`}
                  >
                    <IconBattery1 color="red" />
                  </Tooltip>
                ) : (
                  <IconBattery4 color="green" />
                )
              ) : (
                <></>
              )}
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text>Отчет об обратном потоке</Text>
              {getMeterInfoType?.reverseFlowAlarm ? (
                <Tooltip label={`Ошибка обратного потока`}>
                  <IconCircleArrowLeft color={"red"} />
                </Tooltip>
              ) : (
                <IconCircleArrowLeft color={"green"} />
              )}
            </Group>
          </>
        )}
        {meterType === "gas" && (
          <>
            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Источник питания</Text>
              <Text c="dimmed">{detailMeterInfo?.battery}</Text>
            </Group>
            <Divider />
            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Температура</Text>
              <Text c="dimmed">{detailMeterInfo?.temperature}</Text>
            </Group>
            <Divider />

            <Divider c="dimmed" mb="md" />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Уровень сигнала</Text>
              <Text c="dimmed">{detailMeterInfo?.csq}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text> ICCID SIM карты</Text>
              <Text c="dimmed">{detailMeterInfo?.iccid}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Шум</Text>
              <Text c="dimmed">{detailMeterInfo?.signalNoise}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>IMSI</Text>
              <Text c="dimmed">{detailMeterInfo?.imsi}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Версия прошивки</Text>
              <Text c="dimmed">{detailMeterInfo?.softwareVersion}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Напряжение источника питания</Text>
              <Text c="dimmed">{detailMeterInfo?.spareBatteryMilliVolt}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Типоразмер</Text>
              <Text c="dimmed">{detailMeterInfo?.caliber}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Интенсивность сигнала</Text>
              <Text c="dimmed">{detailMeterInfo?.signalIntensity}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>IMEI модуля </Text>
              <Text c="dimmed">{detailMeterInfo?.imei}</Text>
            </Group>
            <Divider />

            <Group p={"xs"} justify="space-between" wrap="nowrap">
              <Text>Время работы прибора</Text>
              <Text c="dimmed">{detailMeterInfo?.workTime}</Text>
            </Group>
            <Divider />
          </>
        )}
      </Stack>
      <Divider c="dimmed" mb="md" />
      <Stack>
        <Group justify="space-between" wrap="nowrap">
          <Text>Тип клиента</Text>
          <Text c="dimmed">{getMeterInfoType?.roleName ?? "-"}</Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text>Лицевой счет</Text>
          <Text c="dimmed">
            {getMeterInfoType?.personalAccountNumber ?? "-"}
          </Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text>ФИО</Text>
          <Text c="dimmed">{getMeterInfoType?.fullName ?? "-"}</Text>
        </Group>

        <Group justify="space-between" wrap="nowrap">
          <Text>Адрес</Text>
          <Text lineClamp={2} c="dimmed">
            {getMeterInfoType?.location ?? "-"}
          </Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text>Контактный телефон</Text>
          <Text c="dimmed">{getMeterInfoType?.phoneNumber ?? "-"}</Text>
        </Group>
        <Group></Group>
      </Stack>
    </Drawer>
  );
};
