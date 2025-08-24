import React, { useCallback, useState } from "react";
import {
  BlockStack,
  Card,
  FormLayout,
  InlineStack,
  Button,
  Tabs,
  Text,
  TextField,
  Spinner,
} from "@shopify/polaris";
import { WalletIcon } from "@shopify/polaris-icons";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const SignInSignUp = () => {
  const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  const [isLoginFailed, setIsLoginFailed] = useState(false);
  const [selected, setSelected] = useState(0);
  const handleTabChange = useCallback(
    (selectedTabIndex) => setSelected(selectedTabIndex),
    []
  );

  // State for Sing up
  const [signUpData, setSignUpData] = useState({
    fullName: "",
    email: "",
    password: "",
    cPassword: "",
  });

  const [signUpError, setSignUpError] = useState({
    fullName: "",
    email: "",
    password: "",
    cPassword: "",
  });
  const [signInError, setSignInError] = useState({
    email: "",
    password: "",
  });

  // State for Sing up
  const [signInData, setSignInData] = useState({
    email: "",
    password: "",
  });

  // onChange Handler
  function onChangeHandler(key, value) {
    selected === 0 &&
      setSignInData((pre) => {
        return { ...pre, [key]: value };
      });
    selected === 1 &&
      setSignUpData((pre) => {
        return { ...pre, [key]: value };
      });
  }

  // Registration Mutation

  const [registrationData, setRegistrationData] = useState({});
  const registerMutation = useMutation({
    mutationFn: async () =>
      await axios.post("http://localhost:2100/user", registrationData),
    onSuccess: () => {
      setSignUpData({
        fullName: "",
        email: "",
        password: "",
        cPassword: "",
      });

      setSelected(0);
    },
    onError: () => console.log("Registration Failed"),
  });

  // Register Submit
  async function registerSubmit() {
    setSignUpError({
      fullName: "",
      email: "",
      password: "",
      cPassword: "",
    });
    if (signUpData.fullName === "") {
      setSignUpError((prev) => ({ ...prev, fullName: "Full name required!" }));
      return;
    }
    if (!emailRegex.test(signUpData.email)) {
      setSignUpError((prev) => ({ ...prev, email: "Email required!" }));
      return;
    }
    if (signUpData.password === "" && signUpData.password.length < 4) {
      setSignUpError((prev) => ({
        ...prev,
        password: "Password required minimum 4 digits!",
      }));
      return;
    }
    if (signUpData.password !== signUpData.cPassword) {
      setSignUpError((prev) => ({
        ...prev,
        cPassword: "Password not matched!",
      }));
      return;
    }

    const userData = {
      fullName: signUpData.fullName,
      email: signUpData.email,
      password: signUpData.password,
    };
    setRegistrationData(userData);
    registerMutation.mutate();
  }

  // Mutation

  const [loginData, setLoginData] = useState({});
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const loginMutation = useMutation({
    mutationFn: async () => {
      await axios.post("http://localhost:2100/user/login", loginData, {
        withCredentials: true,
      });
    },
    onSuccess: () => {
      setSignInData({ email: "", password: "" });
      queryClient.invalidateQueries("expense");

      navigate("/dashboard", { replace: true });
    },
    onError: () => setIsLoginFailed(true),
  });

  async function logInSubmit() {
    setSignInError({
      email: "",
      password: "",
    });
    const loginUser = {
      email: signInData.email,
      password: signInData.password,
    };

    if (!emailRegex.test(signInData.email)) {
      setSignInError((prev) => ({ ...prev, email: "Email required!" }));
      return;
    }
    if (signInData.password === "") {
      setSignInError((prev) => ({
        ...prev,
        password: "Password required!",
      }));
      return;
    }
    setLoginData(loginUser);
    loginMutation.mutate();
  }

  const tabs = [
    {
      id: "signIn",
      content: "Sign In",
    },
    {
      id: "signUp",
      content: "Sign Up",
    },
  ];

  return (
    <div className="absolute z-50 top-3/6 left-3/6 -translate-1/2">
      <div className="w-[480px] ">
        <Card>
          <BlockStack align="center" gap={"400"}>
            <InlineStack align="center">
              <WalletIcon
                style={{
                  marginTop: "20px",
                  width: "70px",
                  height: "70px",
                  fill: "green",
                  padding: "10px",
                  background: "#E3F1DF",
                  borderRadius: "50%",
                }}
              />
            </InlineStack>

            <Text as="h2" alignment="center" variant="heading2xl">
              Budget Tracker
            </Text>
            <Text alignment="center" as="p" fontWeight="" variant="bodyLg">
              <span className="tracking-wider">
                {selected === 1
                  ? "Create an account to get started"
                  : "Sign in to manage your finances"}
              </span>
            </Text>

            {/* Tabs Header Only */}
            <Tabs
              tabs={tabs}
              selected={selected}
              onSelect={handleTabChange}
              fitted
            ></Tabs>

            {/* Tab Content rendered Separately */}
            <div className="pt-4 px-4 pb-7">
              {selected === 1 && (
                <FormLayout>
                  <TextField
                    label="Full Name"
                    value={signUpData.fullName}
                    error={signUpError.fullName || false}
                    onChange={(v) => {
                      onChangeHandler("fullName", v);
                    }}
                    autoComplete="off"
                    placeholder="Enter your full name"
                  />
                  <TextField
                    type="email"
                    label="Email"
                    error={signUpError.email || false}
                    value={signUpData.email}
                    onChange={(v) => {
                      onChangeHandler("email", v);
                    }}
                    autoComplete="email"
                    placeholder="Enter your email"
                  />
                  <TextField
                    type="password"
                    label="Password"
                    error={signUpError.password || false}
                    value={signUpData.password}
                    onChange={(v) => {
                      onChangeHandler("password", v);
                    }}
                    autoComplete="off"
                    placeholder="Create a password (min 4 characters)"
                  />
                  <TextField
                    type="password"
                    label="Confirm Password"
                    error={signUpError.cPassword || false}
                    value={signUpData.cPassword}
                    onChange={(v) => {
                      onChangeHandler("cPassword", v);
                    }}
                    autoComplete="off"
                    placeholder="Confirm your password"
                  />
                  <Button
                    loading={registerMutation.isPending}
                    variant="primary"
                    onClick={registerSubmit}
                    fullWidth
                    size="large"
                  >
                    Create Account
                  </Button>
                </FormLayout>
              )}
              {selected === 0 && (
                <FormLayout>
                  <TextField
                    type="email"
                    label="Email"
                    value={signInData.email}
                    error={signInError.email || false}
                    onChange={(v) => {
                      onChangeHandler("email", v);
                    }}
                    autoComplete="email"
                    placeholder="Enter your email"
                  />
                  <TextField
                    type="password"
                    label="Password"
                    error={signInError.password || false}
                    value={signInData.password}
                    onChange={(v) => {
                      onChangeHandler("password", v);
                    }}
                    autoComplete="off"
                    placeholder="Enter your password "
                  />

                  {isLoginFailed && (
                    <Text as="p" tone="critical" alignment="center">
                      Login failed. Please check your email and password.
                    </Text>
                  )}

                  <Button
                    variant="primary"
                    onClick={logInSubmit}
                    fullWidth
                    size="large"
                    loading={loginMutation.isPending}
                  >
                    Sign In
                  </Button>
                </FormLayout>
              )}
            </div>
          </BlockStack>
        </Card>
      </div>

      {/* Sing in <-> Sign up */}
    </div>
  );
};

export default SignInSignUp;
