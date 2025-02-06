import { IElectricReadout } from "@/entities/readout/types/electric-readout-type";
import { IGasReadout } from "@/entities/readout/types/gas-readout-type";
import { IReadoutMeter } from "@/entities/readout/types/readout-meter-type";
import { IWarmReadout } from "@/entities/readout/types/warm-readout-type";
import { IWaterReadout } from "@/entities/readout/types/water-readout-type";
import { create } from "zustand";

interface SelectedMetersState {
  selectedMeters: IReadoutMeter[];
  setSelectedMeters: (meters: IReadoutMeter[]) => void;
  selectedMeterIds: string[];
  setSelectedMeterIds: (ids: string[]) => void;
}
export const useSelectedMetersStore = create<SelectedMetersState>((set) => ({
  selectedMeters: [],
  setSelectedMeters: (meters) => set({ selectedMeters: meters }),
  selectedMeterIds: [],
  setSelectedMeterIds: (ids) => set({ selectedMeterIds: ids }),
}));
