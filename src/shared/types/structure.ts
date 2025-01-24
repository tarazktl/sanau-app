export interface IStructure {
    activeMeters: number;
    icon: string;
    inactiveMeters: number;
    key: string;
    title: string | React.ReactNode;
    type: string;
    hasChild: boolean;
    parentKey: string | null;
    totalMeters: number;
    filteredTotalMeterByStatus: number;
    children?: IStructure[];
  }