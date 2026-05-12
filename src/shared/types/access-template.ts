export interface IPrivileges {
	id?: number | string;
	name?: string;
	code?: string | null;
}

export interface IAccessTemplate {
	id: string | number;
	name: string;
	createdAt: string | Date;
	privileges: IPrivileges[];
}
