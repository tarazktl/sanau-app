import { BillingModal } from '@/widgets/modals/billing-modal/billing-modal';
import { CoefTransformModal } from '@/widgets/modals/coef-transform-modal/coef-transform-modal';
import { CreateFolderModal } from '@/widgets/modals/create-folder-modal/create-folder-modal';
import { CreateMeterModal } from '@/widgets/modals/create-meter-modal/create-meter-modal';
import { DirectMeterModal } from '@/widgets/modals/direct-meter-modal/direct-meter-modal';
import { EditConfigStructureModal } from '@/widgets/modals/edit-config-structure-modal/edit-config-structure-modal';
import { EditDeviceIpModal } from '@/widgets/modals/edit-device-ip-modal/edit-device-ip-modal';
import { ExportModal } from '@/widgets/modals/export-report-modal/export-report-modal';
import { BulkPrefixReportModal } from '@/widgets/modals/bulk-prefix-report/bulk-prefix-report.modal';
import { ImportReportModal } from '@/widgets/modals/import-report/import-report.modal';
import { RelayHistoryUploadModal } from '@/widgets/modals/relay-history-modal/UploadReleTemlate';
import { RelayHistoryModal } from '@/widgets/modals/relay-history-modal/relay-history-modal';
import { ConfigSettingsModal } from '@/widgets/modals/settings-config-modal/settings-config-modal';
import { FrequencyUpdateModal } from '@/widgets/modals/update-frequency-modal/update-frequency-modal';
import { UpdateMeterModal } from '@/widgets/modals/update-meter-modal/update-meter-modal';
import { RelayUpdateModal } from '@/widgets/modals/update-relay-modal/update-relay.modal';
import { UploadAttachmentModal } from '@/widgets/modals/upload-attachment-modal/upload-attachment-modal';
import { ReplaceMeterModal } from '@/widgets/modals/replace-meter-modal/replace-meter-modal';
import { VectorChartModal } from '@/widgets/modals/vector-chart.modal/vector-chart.modal';

import { OpenContextModal } from '@/shared/types';

import { styles } from './modal-styles';

export const globalModalList = {
	[UploadAttachmentModal.id]: UploadAttachmentModal.Component,
	[RelayHistoryModal.id]: RelayHistoryModal.Component,
	[RelayHistoryUploadModal.id]: RelayHistoryUploadModal.Component,
	[ConfigSettingsModal.id]: ConfigSettingsModal.Component,
	[EditConfigStructureModal.id]: EditConfigStructureModal.Component,
	[CreateFolderModal.id]: CreateFolderModal.Component,
	[UpdateMeterModal.id]: UpdateMeterModal.Component,
	[CreateMeterModal.id]: CreateMeterModal.Component,
	[DirectMeterModal.id]: DirectMeterModal.Component,
	[CoefTransformModal.id]: CoefTransformModal.Component,
	[BillingModal.id]: BillingModal.Component,
	[ExportModal.id]: ExportModal.Component,
	[RelayUpdateModal.id]: RelayUpdateModal.Component,
	[EditDeviceIpModal.id]: EditDeviceIpModal.Component,
	[ImportReportModal.id]: ImportReportModal.Component,
	[BulkPrefixReportModal.id]: BulkPrefixReportModal.Component,
	[FrequencyUpdateModal.id]: FrequencyUpdateModal.Component,
	[VectorChartModal.id]: VectorChartModal.Component,
	[ReplaceMeterModal.id]: ReplaceMeterModal.Component,
} as const;

export type AppModals = keyof typeof globalModalList;

type ModalDict = {
	[UploadAttachmentModal.id]: React.ComponentProps<
		typeof UploadAttachmentModal.Component
	>['innerProps'];
	[RelayHistoryModal.id]: React.ComponentProps<
		typeof RelayHistoryModal.Component
	>['innerProps'];
	[RelayHistoryUploadModal.id]: React.ComponentProps<
		typeof RelayHistoryUploadModal.Component
	>['innerProps'];
	[ConfigSettingsModal.id]: React.ComponentProps<
		typeof ConfigSettingsModal.Component
	>['innerProps'];
	[EditConfigStructureModal.id]: React.ComponentProps<
		typeof EditConfigStructureModal.Component
	>['innerProps'];
	[CreateFolderModal.id]: React.ComponentProps<
		typeof CreateFolderModal.Component
	>['innerProps'];
	[UpdateMeterModal.id]: React.ComponentProps<
		typeof UpdateMeterModal.Component
	>['innerProps'];
	[CreateMeterModal.id]: React.ComponentProps<
		typeof CreateMeterModal.Component
	>['innerProps'];
	[DirectMeterModal.id]: React.ComponentProps<
		typeof DirectMeterModal.Component
	>['innerProps'];
	[CoefTransformModal.id]: React.ComponentProps<
		typeof CoefTransformModal.Component
	>['innerProps'];
	[BillingModal.id]: React.ComponentProps<
		typeof BillingModal.Component
	>['innerProps'];
	[ExportModal.id]: React.ComponentProps<
		typeof ExportModal.Component
	>['innerProps'];
	[RelayUpdateModal.id]: React.ComponentProps<
		typeof RelayUpdateModal.Component
	>['innerProps'];
	[EditDeviceIpModal.id]: React.ComponentProps<
		typeof EditDeviceIpModal.Component
	>['innerProps'];
	[ImportReportModal.id]: React.ComponentProps<
		typeof ImportReportModal.Component
	>['innerProps'];
	[BulkPrefixReportModal.id]: React.ComponentProps<
		typeof BulkPrefixReportModal.Component
	>['innerProps'];
	[FrequencyUpdateModal.id]: React.ComponentProps<
		typeof FrequencyUpdateModal.Component
	>['innerProps'];
	[VectorChartModal.id]: React.ComponentProps<
		typeof VectorChartModal.Component
	>['innerProps'];
	[ReplaceMeterModal.id]: React.ComponentProps<
		typeof ReplaceMeterModal.Component
	>['innerProps'];
};

export type ModalInnerProps<T extends AppModals> = ModalDict[T];

export const APP_MODALS_DEFAULT_PROPS: {
	[key in AppModals]: OpenContextModal;
} = {
	[UploadAttachmentModal.id]: {
		modal: UploadAttachmentModal.id,
		size: 480,
		styles,
	},
	[RelayUpdateModal.id]: {
		modal: RelayUpdateModal.id,
		size: 480,
		styles,
	},
	[RelayHistoryModal.id]: {
		modal: RelayHistoryModal.id,
		size: 800,
		styles,
	},
	[RelayHistoryUploadModal.id]: {
		modal: RelayHistoryUploadModal.id,
		size: 800,
		styles,
	},
	[ConfigSettingsModal.id]: {
		modal: ConfigSettingsModal.id,
		size: 800,
		styles,
	},
	[EditConfigStructureModal.id]: {
		modal: EditConfigStructureModal.id,
		size: 480,
		styles,
	},
	[CreateFolderModal.id]: {
		modal: CreateFolderModal.id,
		size: 480,
		styles,
	},
	[EditDeviceIpModal.id]: {
		modal: EditDeviceIpModal.id,
		size: 480,
		styles,
	},
	[UpdateMeterModal.id]: {
		modal: UpdateMeterModal.id,
		size: 850,
		styles,
	},
	[CreateMeterModal.id]: {
		modal: CreateMeterModal.id,
		size: 550,
		styles,
	},
	[DirectMeterModal.id]: {
		modal: DirectMeterModal.id,
		size: 420,
		styles,
	},
	[ExportModal.id]: {
		modal: ExportModal.id,
		size: 550,
		styles,
	},
	[CoefTransformModal.id]: {
		modal: CoefTransformModal.id,
		size: 400,
		styles,
	},
	[BillingModal.id]: {
		modal: BillingModal.id,
		size: 800,
		styles,
	},
	[ImportReportModal.id]: {
		modal: ImportReportModal.id,
		size: 800,
		styles,
	},
	[BulkPrefixReportModal.id]: {
		modal: BulkPrefixReportModal.id,
		size: 900,
		styles,
	},
	[FrequencyUpdateModal.id]: {
		modal: FrequencyUpdateModal.id,
		size: 480,
		styles,
	},
	[VectorChartModal.id]: {
		modal: VectorChartModal.id,
		size: 800,
		styles,
	},
	[ReplaceMeterModal.id]: {
		modal: ReplaceMeterModal.id,
		size: 480,
		styles,
	},
} as const;

export const APP_MODALS_DEFAULT_INNER_PROPS: {
	[key in AppModals]: ModalInnerProps<key>;
} = {
	[UploadAttachmentModal.id]: {},
	[RelayHistoryModal.id]: {},
	[RelayHistoryUploadModal.id]: {},
	[ConfigSettingsModal.id]: {},
	[EditConfigStructureModal.id]: {},
	[CreateFolderModal.id]: {},
	[UpdateMeterModal.id]: {},
	[CreateMeterModal.id]: {},
	[DirectMeterModal.id]: {},
	[CoefTransformModal.id]: {},
	[BillingModal.id]: {},
	[ExportModal.id]: {},
	[EditDeviceIpModal.id]: {},
	[RelayUpdateModal.id]: {
		id: '',
		deviceType: '',
		type: 'relayOn' as 'relayOn' | 'relayOff',
	},
	[ImportReportModal.id]: {},
	[BulkPrefixReportModal.id]: {},
	[FrequencyUpdateModal.id]: {
		id: '',
	},
	[VectorChartModal.id]: {
		formProps: {
			meterId: '',
			deviceType: '',
		},
	},
	[ReplaceMeterModal.id]: {},
} as const;
