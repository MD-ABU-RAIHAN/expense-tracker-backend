import { Route, Routes, useNavigate } from "react-router-dom";
import RootLayout from "./components/RootLayout";
import SignInSignUp from "./components/SignInSignUp";
import ExpenseManager from "./components/ExpenseManager/ExpenseManager";
import Hero from "./components/Hero";
import BudgetSummary from "./components/BudgetSummary/BudgetSummary";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import UserContext from "./components/contexts/UserContext";
import ExpenseContext from "./components/contexts/ExpenseContext";
import { useEffect, useState } from "react";
import { Spinner } from "@shopify/polaris";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Check User login or not
  useEffect(() => {
    const hasTokenOrSession = document.cookie.includes("token");
    if (hasTokenOrSession) {
      setIsAuthenticated(true);
    } else {
      navigate("/account", { replace: true });
    }
  }, [navigate]);

  // User Query for Getting User data
  const {
    data: userData,
    isLoading: isLoadingUser,
    isError: isUserError,
    error: userError,
  } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      return await axios.get("http://localhost:2100/user", {
        withCredentials: true,
      });
    },
    retry: false,
    enabled: isAuthenticated,
  });
  const user = userData?.data ? userData.data : {};
  // User Query for Getting Expense Data
  const { data: expense, isLoading: isLoadingExpense } = useQuery({
    queryKey: ["expense"],
    queryFn: async () => {
      return await axios.get("http://localhost:2100/", {
        withCredentials: true,
      });
    },
    retry: false,
    enabled: !!userData?.data,
  });

  const allExpense = expense?.data ?? [];

  // Redirect on 401
  useEffect(() => {
    if (isUserError && userError?.response?.status === 401) {
      navigate("/account", { replace: true });
    } else if (userData?.data) {
      navigate("/dashboard", { replace: true });
    }
  }, [isUserError, userError, userData, navigate]);

  // Show loading spinner while loading
  const isLoadingUserData = isLoadingUser || isLoadingExpense;

  return (
    <UserContext.Provider
      value={{ user, isLoadingUserData, setIsAuthenticated }}
    >
      <ExpenseContext.Provider value={{ allExpense }}>
        <div className="relative max-w-screen h-screen z-30">
          {isLoadingUserData && (
            <div className="absolute w-full h-full z-40 flex justify-center items-center backdrop-blur-2xl">
              <Spinner accessibilityLabel="Spinner example" size="large" />
            </div>
          )}

          <Routes>
            <Route path="/" element={<RootLayout />}>
              <Route
                path="/dashboard"
                element={
                  <>
                    <Hero />
                    <BudgetSummary />
                    <ExpenseManager />
                  </>
                }
              />
              <Route path="/account" element={<SignInSignUp />} />
            </Route>
          </Routes>
        </div>
      </ExpenseContext.Provider>
    </UserContext.Provider>
  );
};

export default App;
