'use client';

import {
	AspectRatio,
	Box,
	Center,
	Grid,
	Image,
	Overlay,
	Stack,
	Text,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import NextImage from 'next/image';

import { Suspense } from 'react';

import { SignInForm } from '@/features/forms/LoginForm';
import { ActivateOperatorForm } from '@/features/forms/LoginForm/components/ActivateOperatorForm';

const ActivateOperatorPage = () => {
	const isMobile = useMediaQuery('(max-width: 48em)');

	return (
		<Suspense fallback={<div>Loading...</div>}>
			<Box
				style={{
					display: isMobile ? 'block' : 'grid',
					gridTemplateColumns: '1.2fr 1fr',
					gridTemplateRows: '1fr',
					maxHeight: 'calc(100vh',
					//  overflow: "hidden",
					backgroundColor: '#E9EEF3',
				}}
			>
				<Box
					p={isMobile ? 0 : 'md'}
					style={{
						height: '100vh',
						borderRadius: isMobile ? 0 : '12px',
						overflow: 'hidden',
						width: '100%',
						backgroundColor: '#E9EEF3',
					}}
				>
					<Box
						pos="relative"
						style={{
							height: '100%',
							width: '100%',
							borderRadius: isMobile ? 0 : '25px',
							overflow: 'hidden',
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
							zIndex: 100,
						}}
					>
						<Image
							src="/images/saiman-main-logo.png"
							alt="auth"
							component={NextImage}
							//fill
							width={185}
							maw={175}
							height={45}
							style={{
								position: 'absolute',
								top: isMobile ? 60 : 20,
								left: 20,
								zIndex: 1000000,
							}}
						/>
						<Image
							src="/images/auth-back.jpeg"
							alt="auth"
							//component={NextImage}
							//fill
							style={{
								objectFit: 'cover',
								objectPosition: 'center',
								width: '100%',
								height: '100%',
								position: 'absolute',
								top: 0,
								left: 0,
							}}
						/>
						<Image
							src="/images/auth-back.jpeg"
							alt="auth"
							//component={NextImage}
							//fill
							style={{
								objectFit: 'cover',
								objectPosition: 'center',
								width: '100%',
								height: '100%',
								position: 'absolute',
								top: 0,
								left: 0,
							}}
						/>
						{!isMobile && (
							<Stack
								gap={0}
								style={{
									position: 'absolute',
									top: '50%',
									left: '50%',
									transform: 'translate(-50%, -50%)',
									zIndex: 1000000,
								}}
							>
								<Text lh={1} c="white" ta="center" fw={700} fz={64}>
									SANAU
								</Text>
								<Text c="white" ta="end" fw={700} size="lg">
									SaaS
								</Text>
							</Stack>
						)}

						<Overlay color="#000" backgroundOpacity={0.82} />
					</Box>
				</Box>
				<Box
					style={{
						height: isMobile ? 'auto' : '100vh',
						overflow: 'hidden',
						backgroundColor: isMobile ? '#98999b3d' : '#E9EEF3',
						borderRadius: isMobile ? '12px' : 0,
						padding: isMobile ? '20px 20px' : '160px 140px 0 50px',

						position: isMobile ? 'absolute' : 'static',
						// top: isMobile ? 'none' : '50%',
						// left: isMobile ? 'none' : '50%',
						...(isMobile && {
							position: 'absolute',
							top: '50%',
							left: '50%',
							transform: 'translate(-50%, -50%)',
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
							width: '90%',
						}),
						//width: isMobile ? '100%' : 'auto',
						zIndex: 200,
					}}
				>
					<ActivateOperatorForm />
				</Box>
			</Box>
		</Suspense>
	);
};

export default ActivateOperatorPage;
