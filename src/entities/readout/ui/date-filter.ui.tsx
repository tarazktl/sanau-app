import { TReactFC, useCreateQueryParam } from "@/shared";
import {
  DateInput,
  DatePicker,
  DateTimePicker,
  DateValue,
} from "@mantine/dates";
import { useSearchParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { match } from "ts-pattern";

interface DateFilterProps {
  label: string;
  queryKey: string;
  defaultValue: string | null;
  minDate?: Date;
  maxDate?: Date;
}

export const DateFilter: TReactFC<DateFilterProps> = ({
  label,
  queryKey,
  defaultValue,
  minDate,
  maxDate,
}) => {

  const [periodType] = useQueryState("period", {
    defaultValue: "DAILY",
  });

  const [queryParam, setQueryParam] = useQueryState(queryKey, {
    defaultValue: defaultValue ?? "",
  }); 
  const onChange = (value: DateValue) => {
    if (value) {
      setQueryParam(value.toISOString());
    } else {
      setQueryParam("");
    }
  };


  return (
    <>
      {match(periodType)
        .with("HOURLY", () => (
          <DateTimePicker
            clearable
            minDate={minDate}
            maxDate={maxDate}
            variant="filled"
            valueFormat="DD.MM.YYYY HH:mm"
            placeholder={label}
            value={queryParam ? new Date(queryParam) : null}
            onChange={onChange}
          />
        ))
        .otherwise(() => (
          <DateInput
            clearable
            minDate={minDate}
            maxDate={maxDate}
            variant="filled"
            placeholder={label}
            value={queryParam ? new Date(queryParam) : null}
            onChange={onChange}
          />
        ))}
    </>
  );
};
