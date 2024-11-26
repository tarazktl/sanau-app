import { TReactFC, useCreateQueryParam } from "@/shared";
import { useParams } from "next/navigation";
import { useSegmentOptions } from "../lib";
import { SegmentedControl } from "@mantine/core";
import { useQueryState } from "nuqs";

interface IChartChangeSegmentProps {}

export const ChartChangeSegment: TReactFC<IChartChangeSegmentProps> = ({}) => {
  const segmentOptions = useSegmentOptions();
  const [chartSegmentValue, setChartSegmentValue] = useQueryState(
    "chartSegmentValue",
    { defaultValue: "barChart" }
  );

  return (
    <SegmentedControl
      value={chartSegmentValue}
      onChange={setChartSegmentValue}
      data={segmentOptions}
    />
  );
};
