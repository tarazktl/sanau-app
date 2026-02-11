'use client';

import { Box, Image } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import NextImage from 'next/image';

import { Suspense } from 'react';

import { SignInForm } from '@/features/forms/LoginForm';

import { AnimatedMetersBackground } from './animated-meters-background';

const SignInPage = () => {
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
							zIndex: 100,
						}}
					>
						{/* Logo */}
						<Image
							src="/images/saiman-main-logo.png"
							alt="auth"
							component={NextImage}
							width={185}
							maw={175}
							height={45}
							style={{
								position: 'absolute',
								top: isMobile ? 60 : 20,
								left: 20,
								zIndex: 1000,
							}}
						/>

						{/* Animated background */}
						<AnimatedMetersBackground />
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
					<SignInForm />
				</Box>
			</Box>
		</Suspense>
	);
};

export default SignInPage;
