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

const myGray: MantineColorsTuple = [
  "#eff4fe",
  "#e3e6ed",
  "#D0D5DD",
  "#a9aebb",
  "#8e96a5",
  "#7d8699",
  "#757e93",
  "#667085",
  "#566074",
  "#475369",
];

// '50': '#f2fbf3',
// '100': '#e1f7e3',
// '200': '#c4eec8',
// '300': '#80d888',
// '400': '#61c76a',
// '500': '#3bac46',
// '600': '#2c8d36',
// '700': '#25702d',
// '800': '#225928',
// '900': '#1e4923',
// '950': '#0b280f',

const pastelGreen: MantineColorsTuple = [
  "#f2fbf3",
  "#e1f7e3",
  "#c4eec8",
  "#80d888",
  "#61c76a",
  "#3bac46",
  "#2c8d36",
  "#25702d",
  "#225928",
  "#1e4923",
];

const pastelBlack: MantineColorsTuple = [
  "#f2f2f2",
  "#d9d9d9",
  "#bfbfbf",
  "#a6a6a6",
  "#8c8c8c",
  "#595959",
  "#404040",
  "#262626",
  "#0d0d0d",
  "#1a1a1a",
];

const myBlue: MantineColorsTuple = [
  "#e5f5ff",
  "#b3e1ff",
  "#80cdff",
  "#4db9ff",
  "#1aa6ff",
  "#008ce6",
  "#006db3",
  "#004e80",
  "#002f4d",
  "#00101a",
];

const myViolet: MantineColorsTuple = [
  "#ebedfa",
  "#c2caef",
  "#9aa6e5",
  "#7183da",
  "#495fd0",
  "#2f45b6",
  "#25368e",
  "#1a2765",
  "#10173d",
  "#050814",
];

const secondaryColor: MantineColorsTuple = [
  "#7281A1",
  "#7281A1",
  "#7281A1",
  "#7281A1",
  "#7281A1",
  "#7281A1",
  "#7281A1",
  "#7281A1",
  "#7281A1",
  "#7281A1",
];

const theme: MantineThemeOverride = {
  fontSizes: {
    xs: rem(12),
    sm: rem(13),
    md: rem(15),
    lg: rem(20),
    xl: rem(24),
  },
  radius: {
    xs: rem(4),
    sm: rem(6),
    md: rem(12),
    lg: rem(20),
    xl: rem(24),
  },
  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(24),
    xl: rem(32),
  },
  black: "#344054",
  white: "#ffffff",
  primaryColor: "pastelBlack",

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
