export interface IStructure {
	activeMeters: number;
	icon: string;
	inactiveMeters: number;
	key: string;
	title: string | React.ReactNode;
	type: string;

	isFider: boolean | null;
	isMain: boolean | null;
	hasChild: boolean;
	parentKey: string | null;
	totalMeters: number;
	filteredTotalMeterByStatus: number;
	children?: IStructure[];
}
