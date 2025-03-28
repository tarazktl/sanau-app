import { IReadoutMeter } from "@/entities/readout/types/readout-meter-type";
import { create } from "zustand";

interface SelectedMetersState {
  selectedStructures: IReadoutMeter[];
  setSelectedMeters: (meters: IReadoutMeter[]) => void;
  selectedMeterIds: string[];
  setSelectedMeterIds: (ids: string[]) => void;
}
export const useSelectedMetersStore = create<SelectedMetersState>((set) => ({
  selectedStructures: [],
  setSelectedMeters: (meters) => set({ selectedStructures: meters }),
  selectedMeterIds: [],
  setSelectedMeterIds: (ids) => set({ selectedMeterIds: ids }),
}));
