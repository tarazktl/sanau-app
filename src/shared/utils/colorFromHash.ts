import { DefaultMantineColor, MantineColorsTuple, MantineThemeColors } from '@mantine/core';
import { stringToColorHash } from './stringToColorHash';
import { ExtendedCustomColors } from '../types';

export type ColorPalette = Record<ExtendedCustomColors, MantineColorsTuple>;

export const colorFromHash = (
  str: string,
  colorPalette: MantineThemeColors
): string => {
  const paletteKeys = Object.keys(colorPalette);
  const paletteIndex = Math.abs(stringToColorHash(str)) % paletteKeys.length;
  const chosenPaletteKey = paletteKeys[paletteIndex];
  // const chosenPalette = colorPalette[chosenPaletteKey];

  // const colorIndex = Math.abs(stringToColorHash(str)) % chosenPalette.length;
  return `${chosenPaletteKey}.7`;
};
