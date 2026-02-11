import { MANTINE_THEME_COMPONENTS } from "@/shared/constants/themeComponents";
import {
  MantineColorsTuple,
  MantineTheme,
  MantineThemeOverride,
  rem,
} from "@mantine/core";

interface MantineThemeOverrideExtended extends MantineThemeOverride {
  globalStyles?: (theme: MantineTheme) => any;
}

// Modern Slate Gray palette
const myGray: MantineColorsTuple = [
  "#f8fafc",
  "#f1f5f9",
  "#e2e8f0",
  "#cbd5e1",
  "#94a3b8",
  "#64748b",
  "#475569",
  "#334155",
  "#1e293b",
  "#0f172a",
];

// Modern Emerald Green
const pastelGreen: MantineColorsTuple = [
  "#ecfdf5",
  "#d1fae5",
  "#a7f3d0",
  "#6ee7b7",
  "#34d399",
  "#10b981",
  "#059669",
  "#047857",
  "#065f46",
  "#064e3b",
];

// Modern Slate
const pastelBlack: MantineColorsTuple = [
  "#f8fafc",
  "#f1f5f9",
  "#e2e8f0",
  "#cbd5e1",
  "#94a3b8",
  "#64748b",
  "#475569",
  "#334155",
  "#1e293b",
  "#0f172a",
];

// Modern Blue
const myBlue: MantineColorsTuple = [
  "#eff6ff",
  "#dbeafe",
  "#bfdbfe",
  "#93c5fd",
  "#60a5fa",
  "#3b82f6",
  "#2563eb",
  "#1d4ed8",
  "#1e40af",
  "#1e3a8a",
];

// Modern Violet
const myViolet: MantineColorsTuple = [
  "#f5f3ff",
  "#ede9fe",
  "#ddd6fe",
  "#c4b5fd",
  "#a78bfa",
  "#8b5cf6",
  "#7c3aed",
  "#6d28d9",
  "#5b21b6",
  "#4c1d95",
];

const secondaryColor: MantineColorsTuple = [
  "#f8fafc",
  "#e2e8f0",
  "#cbd5e1",
  "#94a3b8",
  "#64748b",
  "#475569",
  "#334155",
  "#1e293b",
  "#0f172a",
  "#020617",
];

const theme: MantineThemeOverride = {
  fontSizes: {
    xs: rem(12),
    sm: rem(13),
    md: rem(15),
    lg: rem(18),
    xl: rem(22),
  },
  radius: {
    xs: rem(6),
    sm: rem(8),
    md: rem(12),
    lg: rem(16),
    xl: rem(24),
  },
  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(24),
    xl: rem(32),
  },
  shadows: {
    xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    sm: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  },
  black: "#1e293b",
  white: "#ffffff",
  primaryColor: "myBlue",
  primaryShade: 5,
  defaultRadius: "md",

  components: MANTINE_THEME_COMPONENTS,
  colors: {
    myGray,
    secondaryColor,
    myBlue,
    myViolet,
    pastelGreen,
    pastelBlack,
  },
};

export const getThemeWithFont = (style: {
  fontFamily: string;
  fontWeight?: number;
  fontStyle?: string;
}): MantineThemeOverrideExtended => ({
  ...theme,
  fontFamily: `${style.fontFamily} !important`,
  headings: {
    ...theme.headings,
    fontFamily: style.fontFamily,
  },
});
