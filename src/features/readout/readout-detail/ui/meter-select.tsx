"use client";

import { useEffect, useMemo } from "react";
import { Select } from "@mantine/core";
import { parseAsBoolean, useQueryState } from "nuqs";
import {
  ACTIVE_SELECTED_METER_ID,
  DEVICE_TYPE,
  IS_SELECTED_ALL,
  TReactFC,
} from "@/shared";
import { useLastMeterByTypeStore } from "@/features/readout/hooks/useLastMeterByType.store";

interface MeterSelectProps {
  meterIds: { meterId: string; title: string }[];
  defaultValue?: string;
  disabled?: boolean;
  onChange?: (meterId: string | null) => void;
}

export const MeterSelect: TReactFC<MeterSelectProps> = ({
  meterIds,
  defaultValue,
  disabled = false,
  onChange,
}) => {
  const [deviceType] = useQueryState(DEVICE_TYPE, { defaultValue: "all" });
  const [isSelectAll] = useQueryState(IS_SELECTED_ALL, parseAsBoolean.withDefault(false));
  const [activeSelectedMeterId, setActiveSelectedMeterId] = useQueryState(
    ACTIVE_SELECTED_METER_ID,
    { defaultValue: "" }
  );

  const { getLast, setLast } = useLastMeterByTypeStore();

  const data = useMemo(
    () => meterIds.map((m) => ({ value: m.meterId, label: m.title })),
    [meterIds]
  );

  useEffect(() => {
    if (disabled || deviceType === "all" || isSelectAll) {
      if (activeSelectedMeterId) setActiveSelectedMeterId("");
      return;
    }
    if (activeSelectedMeterId && meterIds.some((m) => m.meterId === activeSelectedMeterId)) {
      return;
    }
    if (defaultValue && meterIds.some((m) => m.meterId === defaultValue)) {
      setActiveSelectedMeterId(defaultValue);
      setLast(String(deviceType), defaultValue);
      return;
    }
    const last = getLast(String(deviceType));
    if (last && meterIds.some((m) => m.meterId === last)) {
      setActiveSelectedMeterId(last);
      return;
    }
    if (meterIds.length > 0) {
      const first = meterIds[0].meterId;
      setActiveSelectedMeterId(first);
      setLast(String(deviceType), first);
      return;
    }
    setActiveSelectedMeterId("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceType, isSelectAll, disabled, meterIds, defaultValue]);

  const value =
    disabled || deviceType === "all" || isSelectAll ? null : activeSelectedMeterId || null;

  return (
    <Select
      label="Счетчики"
      placeholder="Выберите счетчик"
      data={data}
      disabled={disabled || deviceType === "all" || isSelectAll || data.length === 0}
      value={value}
      key={`${deviceType}-${data.length}`}
      onChange={(val) => {
        const v = val ?? "";
        setActiveSelectedMeterId(v);
        if (deviceType !== "all" && v) setLast(String(deviceType), v);
        onChange?.(val ?? null);
      }}
      searchable
      nothingFoundMessage="Счётчики не найдены"
      allowDeselect={false}
    />
  );
};
