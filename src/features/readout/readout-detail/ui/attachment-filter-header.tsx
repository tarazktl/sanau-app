import {
  METER_ATTACHMENT_DATE_FROM,
  METER_ATTACHMENT_DATE_TO,
} from "@/entities/meter-attachment/lib/date-query";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { DateFilter } from "@/entities/readout/ui";
import { openAppModal } from "@/features/modal/open-app-modal";
import { TReactFC, useQueryParam } from "@/shared";
import { Grid, SegmentedControl } from "@mantine/core";
import { useQueryState } from "nuqs";

export const AttachmentFilterHeader: TReactFC = () => {
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );

  const [attachmentType, setAttachmentType] = useQueryState(ATTACHMENT_TYPE, {
    defaultValue: "image",
  });

  const dateFrom = useQueryParam(METER_ATTACHMENT_DATE_FROM);

  const disabledDates = {
    to: new Date(),
    from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
  };

  return (
    <Grid>
      <Grid.Col span="auto">
        <SegmentedControl
          value={attachmentType}
          onChange={setAttachmentType}
          data={[
            { label: "Фото", value: "image" },
            { label: "Документ", value: "document" },
          ]}
        />
      </Grid.Col>
      <Grid.Col span="auto">
        <DateFilter
          defaultValue={previousMonthDate.toISOString()}
          queryKey={METER_ATTACHMENT_DATE_FROM}
          label="Дата от"
         // minDate={disabledDates.from}
          //maxDate={disabledDates.to}
        />
      </Grid.Col>
      <Grid.Col span="auto">
        <DateFilter
          defaultValue={new Date().toISOString()}
          queryKey={METER_ATTACHMENT_DATE_TO}
          label="Дата до"
         // maxDate={disabledDates.to}
         // minDate={dateFrom ? new Date(dateFrom) : disabledDates.from}
        />
      </Grid.Col>
    </Grid>
  );
};
