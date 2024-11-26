// import {
//   ElectricParamType,
//   GasParamType,
//   IElectricReadout,
//   IGasReadout,
//   IWarmReadout,
//   IWaterReadout,
//   WarmParamType,
//   WaterParamType,
// } from "@/entities/readout/types";
// import { formatDateWithTime, TMeterType } from "@/shared";
// import { useParams } from "next/navigation";
// import { useQueryState } from "nuqs";
// import {
//   electricChartOptions,
//   electricSeriesColorsOptions,
//   electricSeriesNameOptions,
//   gasChartOptions,
//   gasSeriesColorsOptions,
//   gasSeriesNameOptions,
//   warmChartOptions,
//   warmSeriesColorsOptions,
//   warmSeriesNameOptions,
//   waterChartOptions,
//   waterSeriesColorsOptions,
//   waterSeriesNameOptions,
// } from "./chart-options-data";
// import { match } from "ts-pattern";

// type ChartOptionsType = Record<string, any>;
// type SeriesOptionsType = Record<string, string>;

// interface TypeOptionsMap {
//   options: ChartOptionsType;
//   names: SeriesOptionsType;
//   colors: SeriesOptionsType;
//   getData: (item: any) => Record<string, any>;
// }

// export const useChartData = (
//   readoutData:
//     | IElectricReadout[]
//     | IWarmReadout[]
//     | IWaterReadout[]
//     | IGasReadout[]
// ) => {
//   const { meterType } = useParams() as { meterType: TMeterType };

//   const [chartParamFilter] = useQueryState("chartParamFilter", {
//     defaultValue: match(meterType)
//       .with("electric", () => "positiveActiveEnergy")
//       .with("warm", () => "energy")
//       .with("water", () => "consumption")
//       .with("gas", () => "usegascount")
//       .otherwise(() => "positiveActiveEnergy"),
//   });

//   const extractValue = (value: unknown): number =>
//     typeof value === "object"
//       ? Number((value as { diff?: number }).diff ?? 0)
//       : 0;

//   const getData = <T extends Record<string, any>, K extends keyof T>(
//     item: T,
//     options: ChartOptionsType,
//     paramType: K
//   ): Record<string, number | string> => ({
//     ...Object.keys(options).reduce((acc, key) => {
//       const value = item[paramType]?.[options[key]] ?? 0;
//       acc[key] =
//         typeof value === "number"
//           ? value
//           : parseFloat(value) || extractValue(value);
//       return acc;
//     }, {} as Record<string, number>),
//     date: formatDateWithTime(item.fixedAt, { showTime: true }),
//   });

//   const generateSeries = (
//     options: ChartOptionsType,
//     names: SeriesOptionsType,
//     colors: SeriesOptionsType
//   ) =>
//     Object.keys(options[chartParamFilter]).map((key) => ({
//       name: key,
//       label: names[key],
//       color: colors[key],
//     }));

//   const typeOptionsMap: Record<TMeterType, TypeOptionsMap> = {
//     electric: {
//       options: electricChartOptions,
//       names: electricSeriesNameOptions,
//       colors: electricSeriesColorsOptions,
//       getData: (item: IElectricReadout) =>
//         getData(
//           item,
//           electricChartOptions,
//           chartParamFilter as ElectricParamType
//         ),
//     },
//     warm: {
//       options: warmChartOptions,
//       names: warmSeriesNameOptions,
//       colors: warmSeriesColorsOptions,
//       getData: (item: IWarmReadout) =>
//         getData(item, warmChartOptions, chartParamFilter as WarmParamType),
//     },
//     water: {
//       options: waterChartOptions,
//       names: waterSeriesNameOptions,
//       colors: waterSeriesColorsOptions,
//       getData: (item: IWaterReadout) => ({
//         value: item[waterChartOptions[chartParamFilter as WaterParamType]],
//         date: formatDateWithTime(item.fixedAt, { showTime: true }),
//       }),
//     },
//     gas: {
//       options: gasChartOptions,
//       names: gasSeriesNameOptions,
//       colors: gasSeriesColorsOptions,
//       getData: (item: IGasReadout) => ({
//         value: item[gasChartOptions[chartParamFilter as GasParamType]],
//         date: formatDateWithTime(item.fixedAt, { showTime: true }),
//       }),
//     },
//   };

//   if (!readoutData || !typeOptionsMap[meterType]) {
//     return { data: [], series: [] };
//   }

//   const {
//     options,
//     names,
//     colors,
//     getData: getDataForType,
//   } = typeOptionsMap[meterType];

//   return {
//     data: (readoutData as any[]).map(getDataForType),
//     series: generateSeries(options, names, colors),
//   };
// };
