import { TMeterType, TReactFC, useCreateQueryParam } from "@/shared";
import { Button, Grid } from "@mantine/core";
import { useParamOptions } from "../lib/use-param-options";
import { useQueryState } from "nuqs";
import { match } from "ts-pattern";
import { useParams } from "next/navigation";

interface IChartFilterButtonsProps {}

export const ChartFilterButtons: TReactFC<IChartFilterButtonsProps> = ({}) => {
  const buttonOptions = useParamOptions();

  const { meterType } = useParams() as { meterType: TMeterType };

  const [chartSegmentValue, setChartSegmentValue] = useQueryState(
    "chartParamFilter",
    {
      defaultValue: match(meterType)
        .with("electric", () => "positiveActiveEnergy")
        .with("warm", () => "energy")
        .with("water", () => "consumption")
        .with("gas", () => "volume")
        .otherwise(() => "positiveActiveEnergy"),
    }
  );

  console.log("chartSegmentValue", chartSegmentValue);

  return (
    <Grid>
      {buttonOptions.map((button, index) => (
        <Grid.Col span="content" key={index}>
          <Button
            variant={chartSegmentValue === button.value ? "filled" : "outline"}
            key={button.value}
            onClick={() => setChartSegmentValue(button.value)}
          >
            {button.label}
          </Button>
        </Grid.Col>
      ))}
    </Grid>
  );
};
