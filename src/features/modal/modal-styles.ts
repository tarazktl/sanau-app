import { CSSProperties, ModalBaseStylesNames } from '@mantine/core';

export const styles:
	| Partial<Record<ModalBaseStylesNames, CSSProperties>>
	| undefined = {
	body: {
		paddingLeft: 24,
		paddingRight: 24,
		paddingBottom: 24,
	},
	header: {
		padding: 24,
		paddingBottom: 15,
	},
	title: {
		fontSize: 18,
		fontWeight: 600,
	},
};
