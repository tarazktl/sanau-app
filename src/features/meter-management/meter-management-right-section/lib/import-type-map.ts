// src/entities/meter-management/lib/import-type-map.ts
import type { UploadPersonsExcelType } from '@/entities/meter-management/api/device-meter-api';

export function mapDeviceTypeToImportType(
	deviceType: string
): UploadPersonsExcelType {
	switch (deviceType) {
		case 'uspd':
		case 'uspd-meter':
			return 'uspd';
		case 'gprs':
			return 'gprs';
		case 'otan':
			return 'otan';
		case 'dinRail':
		case 'dinrail':
			return 'dinrail';
		case 'lorawan':
		case 'lorawan-udp':
		case 'electric-lorawan-udp':
			return 'network';
		case 'bluetooth':
			return 'bluetooth';
		case 'dlms-otan':
			return 'otan';
		case 'dlms-uspd':
			return 'dlms-uspd';
		case 'dlms-otan-dynamic':
			return 'dlms-otan-dynamic';
		case 'alpha':
		case 'alpha-meter':
			return 'alpha-meter';
		case 'gas':
			return 'gas-2';
		case 'warm':
			return 'warm';
		default:
			return 'water-lorawan';
	}
}
