export interface IConfigType {
	haveParent: boolean;
	icon: string;
	inactiveMeters: number;
	key: string;
	meterName: string | null;
	title: string;
	type: string;
	unitedMeter: string | null;
	activeMeters: number;
	children: IConfigType[];
	isGroup: boolean;
}

export interface IMeterConfig {
	active: boolean;
	id: string;
	meterType: string;
	title: string;
	ip: string | null;
}
