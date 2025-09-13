'use client';

import classes from './AdminLayoutBodyContainer.module.css';

import { BoxComponentProps, Container, ContainerProps } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import cx from 'clsx';

import { TReactFC } from '@/shared';

type Props = {
	withPadding?: boolean;
};

// export const AdminLayoutBodyContainer = forwardRef<
//   HTMLDivElement,
//   ContainerProps & BoxComponentProps & Props
// >(({ className, withPadding = false, ...props }, ref) => {
//   return (
//     <Container
//       fluid
//       px={withPadding ? "xl" : 0}
//       className={cx(classes.root, className)}
//       {...props}
//       ref={ref}
//       w="100%"
//     >
//       {props.children}
//     </Container>
//   );
// });

// AdminLayoutBodyContainer.displayName = "AdminLayoutBodyContainer";

export const AdminLayoutBodyContainer: TReactFC<Props> = ({
	withPadding = false,
	ref,
	children,
}) => {
	const isMobile = useMediaQuery('(max-width: 48em)');
	return (
		<Container
			fluid
			px={withPadding ? (isMobile ? 'sm' : 'xl') : 0}
			className={cx(classes.root)}
			w="100%"
			ref={ref}
		>
			{children}
		</Container>
	);
};
