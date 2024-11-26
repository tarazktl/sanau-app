import { formatDateWithTime } from "@/shared";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { chartOptions } from "./chart-options-data-im";

export const useChartData = (readoutData: any[]) => {
  const { meterType } = useParams() as { meterType: string };

  // Извлечение параметра фильтрации
  const [chartParamFilter] = useQueryState("chartParamFilter", {
    defaultValue: Object.keys(chartOptions[meterType]?.options || [])[0],
  });

  // Универсальная функция извлечения данных
  const getData = (item: any) => {
    const options = chartOptions[meterType]?.options[chartParamFilter];

    if (!options) return null;

    if (typeof options === "object") {
      return Object.keys(options).reduce((acc, key) => {
        acc[key] =
          item[chartParamFilter]?.[(options as Record<string, string>)[key]] ||
          0;
        return acc;
      }, {} as Record<string, number>);
    }

    return {
      value: item[options as string] || 0,
    };
  };

  // Генерация данных для графика
  const data = readoutData.map((item) => ({
    ...getData(item),
    date: formatDateWithTime(item.fixedAt, { showTime: true }),
  }));

  // Генерация серии
  const generateSeries = () => {
    const names = chartOptions[meterType]?.names || {};
    const colors = chartOptions[meterType]?.colors || {};

    if (
      typeof chartOptions[meterType]?.options[chartParamFilter] === "object"
    ) {
      return Object.keys(
        chartOptions[meterType]?.options[chartParamFilter] || {}
      ).map((key) => ({
        name: key,
        label: names[key] || key,
        color: colors[key] || "#000",
      }));
    }

    return [
      {
        name: chartParamFilter,
        label: names[chartParamFilter] || chartParamFilter,
        color: colors[chartParamFilter] || "#000",
      },
    ];
  };

  const series = generateSeries();

  return { data, series };
};
