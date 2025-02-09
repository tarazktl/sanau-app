import { TElectricDeviceType, TReactFC } from "@/shared/types";
import { Drawer, Group, Stack, Title, Text, Divider } from "@mantine/core";
import { getMeterInfo } from "../api/readout-api";
import { getMeterInfoByMeterIds } from "../api";
import { useQuery } from "@tanstack/react-query";
import { formatDateWithTime } from "@/shared";

interface IMeterDetailDrawerProps {
  meterId: string;
  opened: boolean;
  onClose: () => void;
}

export const MeterDetailDrawer: TReactFC<IMeterDetailDrawerProps> = ({
  meterId,
  opened,
  onClose,
}) => {
  const { data: getMeterInfoType } = useQuery({
    queryKey: ["meter-info", meterId],
    queryFn: () => getMeterInfoByMeterIds(meterId),
    select: (data) => data[0],
    enabled: !!meterId,
  });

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
          <Text c="dimmed">{getMeterInfoType?.serialNumber}</Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text>Ip адрес:</Text>
          <Text c="dimmed">{getMeterInfoType?.ip}</Text>
        </Group>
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
        <Group justify="space-between" wrap="nowrap">
          <Text>Последнее подключение</Text>
          <Text c="dimmed">
            {getMeterInfoType?.lastTimeConnected &&
              formatDateWithTime(getMeterInfoType?.lastTimeConnected, {
                useSlashFormat: true,
              })}
          </Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text>Изготовитель</Text>
          <Text c="dimmed">{getMeterInfoType?.manufacturer ?? "-"}</Text>
        </Group>
        <Group justify="space-between" wrap="nowrap">
          <Text> Особые характеристики </Text>
          <Text c="dimmed">{getMeterInfoType?.specificType ?? "-"}</Text>
        </Group>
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
