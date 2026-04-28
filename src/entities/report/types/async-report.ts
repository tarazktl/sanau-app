export type ReportTaskStatus =
	| 'PENDING'
	| 'IN_PROGRESS'
	| 'COMPLETED'
	| 'FAILED'
	| 'CANCELLED'
	| 'EXPIRED';

export interface ReportTask {
	taskId: string;
	status: ReportTaskStatus;
	progress: number;
	reportName: string;
	fileUrl?: string;
	error?: string;
	createdAt: string;
	updatedAt?: string;
	completedAt?: string;
	fileExpiresAt?: string;
}
