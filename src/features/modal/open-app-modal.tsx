import { openContextModal } from '@mantine/modals';

import type { OpenContextModal } from '@/shared/types';

import {
	APP_MODALS_DEFAULT_INNER_PROPS,
	APP_MODALS_DEFAULT_PROPS,
	AppModals,
	ModalInnerProps,
} from './modal.config';

type Options<T extends AppModals> = Omit<
	OpenContextModal<ModalInnerProps<T>>,
	'modal'
>;

export function openAppModal<T extends AppModals>(
	modalType: T,
	options: Options<typeof modalType>
) {
	openContextModal({
		innerProps:
			options?.innerProps ?? APP_MODALS_DEFAULT_INNER_PROPS[modalType] ?? {},

		...APP_MODALS_DEFAULT_PROPS[modalType],
		...options,
	});
}
