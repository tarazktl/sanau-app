import {
  METER_ATTACHMENT_DATE_FROM,
  METER_ATTACHMENT_DATE_TO,
} from "@/entities/meter-attachment/lib/date-query";
import { getStableAttachmentDateDefaults } from "@/entities/meter-attachment/lib/attachment-date-defaults";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { DateFilter } from "@/entities/readout/ui";
import { TReactFC } from "@/shared";
import { Grid, SegmentedControl } from "@mantine/core";
import { useQueryState } from "nuqs";

const attachmentDefaults = getStableAttachmentDateDefaults();

export const AttachmentFilterHeader: TReactFC = () => {
  const [attachmentType, setAttachmentType] = useQueryState(ATTACHMENT_TYPE, {
    defaultValue: "image",
  });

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
          defaultValue={attachmentDefaults.from}
          queryKey={METER_ATTACHMENT_DATE_FROM}
          label="Дата от"
        />
      </Grid.Col>
      <Grid.Col span="auto">
        <DateFilter
          defaultValue={attachmentDefaults.to}
          queryKey={METER_ATTACHMENT_DATE_TO}
          label="Дата до"
        />
      </Grid.Col>
    </Grid>
  );
};
