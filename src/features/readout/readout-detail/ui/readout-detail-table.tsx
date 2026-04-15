import {
  IElectricReadout,
  IWarmReadout,
  IWaterReadout,
  IGasReadout,
} from "@/entities/readout/types";
import {
  BaseQueryResponse,
  PAGE_SIZE,
  StyledDataTable,
  TMeterType,
  TReactFC,
  useQueryParam,
} from "@/shared";
import { DataTable } from "mantine-datatable";
import { useElectricColumns } from "../lib/use-electric-column";
import { parseAsInteger, useQueryState } from "nuqs";
import { useWaterColumn } from "../lib/use-water-column";
import { useGasColumn } from "../lib/use-gas-column";
import { useWarmColumns } from "../lib/use-warm-column";
import { useMemo, useRef } from "react";
import { useParams } from "next/navigation";
import { match } from "ts-pattern";

interface IReadoutDetailTableProps {
  readoutData:
    | (IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout)[]
    | undefined;

  totalElements: number;
  fetchNextPage: () => void;
  isLoading: boolean;
  hasPrimaryEnergy?: boolean;
}

export const ReadoutDetailTable: TReactFC<IReadoutDetailTableProps> = ({
  readoutData,
  isLoading,
  totalElements,
  fetchNextPage,
  hasPrimaryEnergy,
}) => {
  const { meterType } = useParams() as { meterType: TMeterType };
  const [param] = useQueryState("param", {
    defaultValue: "all",
  });
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(0));

  const electricColumns = useElectricColumns(param, hasPrimaryEnergy);
  const waterColumns = useWaterColumn(param);
  const gasColumns = useGasColumn();
  const warmColumns = useWarmColumns(param);

  const isGroupColumns = meterType === "electric" || meterType === "warm";

  const onloadMore = () => {
    if (!readoutData) {
      return;
    }

    if (readoutData.length >= totalElements) {
      return;
    }

    fetchNextPage();

    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {match(isGroupColumns)
        .with(false, () => (
          <StyledDataTable
            fetching={isLoading}
            withBorder
            withColumnBorders
            recordsPerPage={PAGE_SIZE}
            withRowBorders
            columns={match(meterType)
              .with("water", () => waterColumns)
              .with("gas", () => gasColumns)
              .otherwise(() => [])}
            records={readoutData ?? []}
            style={{
              height: "calc(100vh - 200px)",
            }}
            onScrollToBottom={onloadMore}
            scrollViewportRef={scrollViewportRef}
          />
        ))
        .otherwise(() => (
          <StyledDataTable
            fetching={isLoading}
            withBorder
            withColumnBorders
            withRowBorders
            recordsPerPage={PAGE_SIZE}
            style={{
              height: "calc(100vh - 200px)",
            }}
            groups={match(meterType)
              .with("electric", () => electricColumns)
              .with("warm", () => warmColumns)
              .otherwise(() => [])}
            records={readoutData ?? []}
            onScrollToBottom={onloadMore}
            scrollViewportRef={scrollViewportRef}
          />
        ))}
    </>
  );
};
