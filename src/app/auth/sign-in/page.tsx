"use client";

import { SignInForm } from "@/features/forms/LoginForm";
import {
  Image,
  Center,
  Grid,
  Box,
  AspectRatio,
  Overlay,
  Stack,
  Text,
} from "@mantine/core";
import NextImage from "next/image";
import { Suspense } from "react";
const SignInPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Box
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gridTemplateRows: "1fr",
          maxHeight: "calc(100vh",
          //  overflow: "hidden",
          backgroundColor: "#E9EEF3",
        }}
      >
        <Box
          p="md"
          style={{
            height: "100vh",
            borderRadius: "12px",
            overflow: "hidden",
            width: "100%",
            backgroundColor: "#E9EEF3",
          }}
        >
          <Box
            pos="relative"
            style={{
              height: "100%",
              width: "100%",
              borderRadius: "25px",
              overflow: "hidden",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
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
                position: "absolute",
                top: 20,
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
                objectFit: "cover",
                objectPosition: "center",
                width: "100%",
                height: "100%",
                position: "absolute",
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
                objectFit: "cover",
                objectPosition: "center",
                width: "100%",
                height: "100%",
                position: "absolute",
                top: 0,
                left: 0,
              }}
            />
            <Stack
              gap={0}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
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
            <Overlay color="#000" backgroundOpacity={0.82} />
          </Box>
        </Box>
        <Box
          style={{
            height: "100vh",
            overflow: "hidden",
            backgroundColor: "#E9EEF3",
            padding: "160px 140px 0 50px",
          }}
        >
          <SignInForm />
        </Box>
      </Box>
    </Suspense>
  );
};

export default SignInPage;
