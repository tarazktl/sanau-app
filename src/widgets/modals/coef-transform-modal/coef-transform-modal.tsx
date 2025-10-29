import {
	Box,
	Button,
	Checkbox,
	Group,
	NumberInput,
	Radio,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { parseAsInteger, useQueryState } from 'nuqs';

import { updateCoefTransform } from '@/entities/meter-management/api/device-meter-api';
import { useFolderStructureTreeStore } from '@/entities/meter-management/lib/config-structure-tree';

import {
	SELECTED_METER,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_COEF_TRANSFORM } from '@/shared/global-id/modal-id.constants';

export interface CoefTransformModalProps {
	onClose?: () => void;
	id?: string;
	phaseCoeff1?: number | null;
	phaseCoeff2?: number | null;
	isMain?: boolean;
	isFider?: boolean;
}

export type CoefTransformModalModalProps = {
	formProps?: CoefTransformModalProps;
};

type MeterRole = 'none' | 'main' | 'fider';

function CoefTransformModalComponent({
	context,
	id: modalId,
	innerProps,
}: ContextModalProps<CoefTransformModalModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const { id, phaseCoeff1, phaseCoeff2, isMain, isFider } =
		innerProps.formProps || {};
	const [deviceTypeCode] = useQueryState('deviceType');

	const { addNode, updateNodeInTree } = useFolderStructureTreeStore();

	const onClose = () => {
		closeModal();
	};
	const form = useForm({
		initialValues: {
			phaseCoeff1: phaseCoeff1 ? phaseCoeff1 : '',
			phaseCoeff2: phaseCoeff2 ? phaseCoeff2 : '',
			// isMain: isMain ?? false,
			// isFider: false, // <— НОВОЕ ПОЛЕ
			role: (isMain ? 'main' : isFider ? 'fider' : 'none') as MeterRole,
		},
	});

	const [pageNumber, setPageNumber] = useQueryState(
		'pageNumber',
		parseAsInteger.withDefault(1)
	);

	const [searchValue, setSearchValue] = useQueryState('searchValue', {
		defaultValue: '',
	});
	const [searchType, setSearchType] = useQueryState('searchType', {
		defaultValue: 'title',
	});

	const [selectedStructure, setSelectedMeter] = useQueryState(SELECTED_METER, {
		defaultValue: '',
	});

	const queryClient = useQueryClient();

	const { mutate: updateCoefTransformMutation } = useMutation({
		mutationKey: ['updateCoefTransform'],
		mutationFn: updateCoefTransform,
		onSuccess: (data: any) => {
			showSuccessNotification({
				updateId: 'update-coef-transform',
				notificationProps: {
					title: 'Успешно',
					message: 'Коэффициенты трансформации обновлены',
				},
			});

			queryClient.invalidateQueries({
				queryKey: [
					'meter-table-data',
					deviceTypeCode,
					selectedStructure,
					searchValue,
					searchType,
					pageNumber,
				],
			});

			onClose();
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'update-coef-transform',
				notificationProps: {
					title: 'Ошибка',
					message:
						error.message ?? 'Не удалось обновить коэффициенты трансформации',
				},
			});
		},
	});

	const handleSubmit = form.onSubmit(async (values) => {
		showLoadingNotification({
			notificationProps: {
				id: 'update-coef-transform',
				title: 'Обновление коэффициентов трансформации',
				message: 'Пожалуйста, подождите...',
			},
		});

		await updateCoefTransformMutation({
			meterId: id ?? '',
			coef1: Number(values.phaseCoeff1),
			coef2: Number(values.phaseCoeff2),
			isMain: values.role === 'main',
			isFider: values.role === 'fider',
			deviceType: deviceTypeCode ?? '',
		});
	});

	return (
		<Box component="form" onSubmit={handleSubmit}>
			{/* <Group mb="sm" gap="md">
				
				<Checkbox
					label="Головной счетчик"
					checked={form.values.isMain}
					onChange={(e) =>
						form.setFieldValue('isMain', e.currentTarget.checked)
					}
				/>
				<Checkbox
					label="Фидер" // <— НОВЫЙ ЧЕКБОКС
					checked={form.values.isFider}
					onChange={(e) =>
						form.setFieldValue('isFider', e.currentTarget.checked)
					}
				/>
			</Group> */}
			<Radio.Group
				name="meterRole"
				label="Тип счётчика"
				description="В одном счётчике нельзя выбрать одновременно «Головной» и «Фидер»"
				value={form.values.role}
				onChange={(value: string) =>
					form.setFieldValue('role', value as MeterRole)
				}
			>
				<Group mt="xs">
					<Radio value="none" label="Обычный" />
					<Radio value="main" label="Головной счётчик" />
					<Radio value="fider" label="Фидер" />
				</Group>
			</Radio.Group>

			<NumberInput
				label="КТТ"
				placeholder="Введите КТТ"
				hideControls
				decimalSeparator=","
				required
				mb="sm"
				{...form.getInputProps('phaseCoeff1')}
			/>

			<NumberInput
				label="КТН"
				placeholder="Введите КТН"
				decimalSeparator=","
				hideControls
				required
				{...form.getInputProps('phaseCoeff2')}
				mb="md"
			/>
			<Group justify="flex-end">
				<Button variant="default" onClick={onClose}>
					Отмена
				</Button>
				<Button type="submit" variant="filled">
					Сохранить
				</Button>
			</Group>
		</Box>
	);
}

export const CoefTransformModal = {
	id: MODAL_ID_COEF_TRANSFORM,
	Component: CoefTransformModalComponent,
} as const;
