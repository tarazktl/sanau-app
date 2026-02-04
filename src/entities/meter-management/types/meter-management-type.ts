export type DeviceType = {
	code: 'USPD';
	id: '1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p';
	meterType: 'electric';
	title: 'УСПД';
	type: 'concentrator';
};

type FolderType = {
	title: string;
};
type ConcentratorType = {
	ip: string;
	port: string;
};

export type FolderStructure = {
	deviceTypeCode: string;
	id: string;
	parentId: string | null;
	type: 'folder' | 'concentrator';
	hasChild: boolean;
	detail: any;
	children: FolderStructure[];
};

export type CreateFolderType = {
	type: 'folder' | 'concentrator';
	parentId: string | null;
	deviceTypeCode: string;
	ip?: string;
	port?: string;
	title?: string;
};

export type UpdateFolderType = {
	id: string;
	type: 'folder' | 'concentrator';
	parentId: string | null;
	deviceTypeCode: string;
	ip?: string;
	port?: string;
	title?: string;
};

export type CreateMeterType = {
	alphaType: boolean;
	connectionType: boolean;
	deviceId: boolean;
	deviceTypeCode: string;
	folderId: string;
	ip: boolean;
	password: boolean;
	port: boolean;
	serial: boolean;
	type: boolean;
	periodType: string;
};

export type BulkPrefixResultDto = {
	totalCount: number;
	success: number;
	error: number;
	meters: {
		serialWithoutPrefix: string;
		serialWithPrefix: string;
		status: boolean;
		message: string;
	}[];
};
