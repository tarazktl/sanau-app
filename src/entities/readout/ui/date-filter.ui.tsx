"use client";
import { useMemo } from "react";
import { DateInput, DateTimePicker, DateValue } from "@mantine/dates";
import { useQueryState } from "nuqs";
import type { TReactFC } from "@/shared";

// аккуратно прибавляем/вычитаем месяц с учётом конца месяца
function addMonthsClamped(d: Date, months: number) {
  const date = new Date(d);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDay));
  return date;
}

type DateKey = "dateFrom" | "dateTo" | "meterAttachmentDateFrom" | "meterAttachmentDateTo" |"reportDateFrom" | "reportDateTo";

interface DateFilterProps {
  label: string;
  queryKey: DateKey;
  defaultValue: string | null;
  minDate?: Date; // глобальные границы (опционально)
  maxDate?: Date;
}

export const DateFilter: TReactFC<DateFilterProps> = ({
  label,
  queryKey,
  defaultValue,
  minDate,
  maxDate,
}) => {
  const [periodType] = useQueryState("period", { defaultValue: "DAILY" });

  const [selfISO, setSelfISO] = useQueryState(queryKey, {
    defaultValue: defaultValue ?? "",
  });
  const siblingKey: DateKey = queryKey === "dateFrom" ? "dateTo" : "dateFrom";
  const [siblingISO, setSiblingISO] = useQueryState(siblingKey, { defaultValue: "" });

  const selfDate = useMemo(() => (selfISO ? new Date(selfISO) : null), [selfISO]);
  const siblingDate = useMemo(
    () => (siblingISO ? new Date(siblingISO) : null),
    [siblingISO]
  );

  // === ДИНАМИЧЕСКИЕ ОГРАНИЧЕНИЯ ДЛЯ DISABLED-ДАТ ===
  // Окно ровно 1 календарный месяц вокруг соседней даты
  const windowMinMax = useMemo(() => {
    if (!siblingDate) return { wmin: minDate, wmax: maxDate };

    if (queryKey === "dateTo") {
      // dateTo в [dateFrom, dateFrom + 1 месяц]
      const wmin = siblingDate;
      const wmax = addMonthsClamped(siblingDate, +1);
      return {
        wmin: minDate ? new Date(Math.max(minDate.getTime(), wmin.getTime())) : wmin,
        wmax: maxDate ? new Date(Math.min(maxDate.getTime(), wmax.getTime())) : wmax,
      };
    } else {
      // dateFrom в [dateTo - 1 месяц, dateTo]
      const wmin = addMonthsClamped(siblingDate, -1);
      const wmax = siblingDate;
      return {
        wmin: minDate ? new Date(Math.max(minDate.getTime(), wmin.getTime())) : wmin,
        wmax: maxDate ? new Date(Math.min(maxDate.getTime(), wmax.getTime())) : wmax,
      };
    }
  }, [queryKey, siblingDate, minDate, maxDate]);

  const computedMin = windowMinMax.wmin;
  const computedMax = windowMinMax.wmax;

  // автокорректировка второй даты, чтобы всегда держать окно = 1 месяц
  const clampPairOnSelect = (picked: Date, pickingTo: boolean) => {
    if (pickingTo) {
      // выбрали dateTo: dateFrom ∈ [dateTo - 1м, dateTo]
      const fromFloor = addMonthsClamped(picked, -1);
      const curFrom = siblingDate;
      if (!curFrom || curFrom < fromFloor || curFrom > picked) {
        setSiblingISO(fromFloor.toISOString());
      }
      setSelfISO(picked.toISOString());
    } else {
      // выбрали dateFrom: dateTo ∈ [dateFrom, dateFrom + 1м]
      const toCeil = addMonthsClamped(picked, +1);
      const curTo = siblingDate;
      if (!curTo || curTo > toCeil || curTo < picked) {
        setSiblingISO(toCeil.toISOString());
      }
      setSelfISO(picked.toISOString());
    }
  };

  const onChange = (val: DateValue) => {
    if (!val) {
      setSelfISO("");
      return;
    }
    const pickingTo = queryKey === "dateTo";
    const picked = val as Date;

    // базовый порядок
    if (pickingTo && siblingDate && picked < siblingDate) {
      setSiblingISO(picked.toISOString());
    }
    if (!pickingTo && siblingDate && picked > siblingDate) {
      setSiblingISO(picked.toISOString());
    }

    clampPairOnSelect(picked, pickingTo);
  };

  const valueFormat =
    periodType === "HOURLY" || periodType === "QUARTERLY" ? "DD.MM.YYYY HH:mm" : "DD.MM.YYYY";
  const Picker =
    periodType === "HOURLY" || periodType === "QUARTERLY" ? DateTimePicker : (DateInput as typeof DateInput);

  return (
    <Picker
      clearable
      // minDate={computedMin}
      // maxDate={computedMax}
      variant="filled"
      valueFormat={valueFormat}
      placeholder={label}
      value={selfDate}
      onChange={onChange}
    />
  );
};
