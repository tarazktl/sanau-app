import { getPieGraph } from "@/entities/readout/api/readout-api";
import { TReactFC } from "@/shared/types";
import { Box } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

interface VectorDto {
  degreeUA: number;
  degreeUB: number;
  degreeUC: number;
  degreeIA: number;
  degreeIB: number;
  degreeIC: number;
  UA: number;
  UB: number;
  UC: number;
  IA: number;
  IB: number;
  IC: number;
}

interface VectorChartProps {
  baseUDegree?: "degreeUA" | "degreeUB" | "degreeUC";
  baseIDegree?: "degreeIA" | "degreeIB" | "degreeIC";
  scaleDifference?: number; // Разница между длиной U и I (по умолчанию 40%)
  width?: number;
  height?: number;
  meterId: string;
  deviceType: string;
}

export const VectorChart: TReactFC<VectorChartProps> = ({
  baseUDegree = "degreeUA",
  baseIDegree = "degreeIA",
  scaleDifference = 0.4,
  width = 270,
  height = 270,
  meterId,
  deviceType,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { data } = useQuery({
    queryKey: ["pie-graph", meterId],
    queryFn: () =>
      getPieGraph({
        meterId,
        deviceType,
      }),
  });

  useEffect(() => {
    if (!canvasRef.current) return;

    if (!data) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 30;

    // Готовим данные для U и I стрелок
    const uValues = [
      {
        label: "Ua",
        degree: data[baseUDegree] || 0,
        value: data.ua,
        color: "#ffcc00",
      },
      {
        label: "Ub",
        degree: (data[baseUDegree] || 0) + (data.degreeUB - data.degreeUA),
        value: data.ub,
        color: "#5abf6c",
      },
      {
        label: "Uc",
        degree: (data[baseUDegree] || 0) + (data.degreeUC - data.degreeUA),
        value: data.uc,
        color: "#ff3c00",
      },
    ];
    const iValues = [
      {
        label: "Ia",
        degree: data[baseIDegree] || 0,
        value: data.ia,
        color: "#ffd900",
      },
      {
        label: "Ib",
        degree: (data[baseIDegree] || 0) + (data.degreeIB - data.degreeIA),
        value: data.ib,
        color: "#78df77",
      },
      {
        label: "Ic",
        degree: (data[baseIDegree] || 0) + (data.degreeIC - data.degreeIA),
        value: data.ic,
        color: "#ff6e00",
      },
    ];

    // Находим максимальные значения и масштабируем длины
    const maxU = Math.max(...uValues.map((u) => u.value));
    const maxI = Math.max(...iValues.map((i) => i.value));

    const scaleU = radius / maxU;
    const scaleI = (radius / maxI) * (1 - scaleDifference);

    const polarToCartesian = (degree: number, length: number) => {
      const radians = (degree - 90) * (Math.PI / 180);
      const x = centerX + length * Math.cos(radians);
      const y = centerY + length * Math.sin(radians);
      return { x, y };
    };

    // Рисуем круг
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = "#ccc";
    ctx.stroke();

    // Рисуем оси X и Y
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY + radius);
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;
    ctx.stroke();

    const drawArrow = (
      degree: number,
      length: number,
      label: string,
      color: string,
      value: number
    ) => {
      const arrowLength = length - 10; // Длина до круга с отступом
      const { x, y } = polarToCartesian(degree, arrowLength);

      // Рисуем стрелку
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Рисуем наконечник стрелки
      const headLength = 8; // Длина наконечника
      const radians = (degree - 90) * (Math.PI / 180);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(
        x - headLength * Math.cos(radians - Math.PI / 6),
        y - headLength * Math.sin(radians - Math.PI / 6)
      );
      ctx.lineTo(
        x - headLength * Math.cos(radians + Math.PI / 6),
        y - headLength * Math.sin(radians + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      // Рисуем значение внутри стрелки
      const valueX = centerX + (x - centerX) / 2;
      const valueY = centerY + (y - centerY) / 2;
      ctx.font = "12px Arial";
      ctx.fillStyle = color;
      ctx.fillText(value.toFixed(2), valueX, valueY);

      // Рисуем метку за пределами круга
      const outerPoint = polarToCartesian(degree, length);
      ctx.fillText(label, outerPoint.x, outerPoint.y);
    };

    // Рисуем стрелки U
    uValues.forEach((u) => {
      drawArrow(u.degree, u.value * scaleU, u.label, u.color, u.value);
    });

    // Рисуем стрелки I
    iValues.forEach((i) => {
      drawArrow(i.degree, i.value * scaleI, i.label, i.color, i.value);
    });
  }, [data, baseUDegree, baseIDegree, scaleDifference, width, height]);

  return (
    <Box style={{ position: "relative", width, height }}>
      <canvas ref={canvasRef} width={width} height={height} />
    </Box>
  );
};
