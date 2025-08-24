import {
  BlockStack,
  Button,
  Card,
  Icon,
  InlineStack,
  ProgressBar,
  Text,
  TextField,
} from "@shopify/polaris";
import { SettingsIcon } from "@shopify/polaris-icons";
import {
  DollarSignIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "../../assets/Icons";
import { WalletIcon, CheckIcon, XIcon } from "@shopify/polaris-icons";
import { useContext, useEffect, useState } from "react";
import ExpenseContext from "../contexts/ExpenseContext";
import UserContext from "../contexts/UserContext";
import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

const BudgetSummary = () => {
  const { allExpense } = useContext(ExpenseContext);
  const { user } = useContext(UserContext);

  const totalSpent =
    allExpense.length > 0
      ? allExpense.reduce((acc, expense) => (acc += expense.amount), 0)
      : 0;
  const remainingBudget = user.budget - totalSpent;
  const monthlyBudget = user.budget;

  const spentPresent = (totalSpent / monthlyBudget) * 100;

  const [isBudgetEdit, setIsBudgetEdit] = useState(false);
  const queryClient = useQueryClient();
  const [editBudgetValue, setEditBudgetValue] = useState("");
  const onChangeHandler = useCallback((value) => {
    setEditBudgetValue(value);
  }, []);
  useEffect(() => {
    if (typeof user?.budget === "number") {
      setEditBudgetValue(user.budget);
    }
  }, [user]);

  const budgetSubmitMutation = useMutation({
    mutationFn: async () => {
      await axios.patch(
        "http://localhost:2100/user/edit",
        { budget: editBudgetValue },
        {
          withCredentials: true,
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries("user");
      setIsBudgetEdit(false);
      onChangeHandler(user.budget);
    },
    onError: () => {
      setIsBudgetEdit(false);
    },
  });

  return (
    <div className="flex flex-col gap-5 ">
      <div className="flex flex-col gap-4 md:grid grid-cols-3 md:gap-2">
        {/* Travel Spent */}
        <Card background="bg-surface-secondary">
          <InlineStack align="space-between">
            <BlockStack gap={"300"}>
              <Text as="h2" variant="headingMd">
                {"Total Spent"}
              </Text>
              <Text as="h2" tone="critical" variant="heading2xl">
                <span className="text-red-600 "> ${totalSpent}</span>
              </Text>
            </BlockStack>
            <BlockStack align="center">
              <TrendingDownIcon className="bg-red-100 text-red-600 rounded-full w-14 h-14 p-3" />
            </BlockStack>
          </InlineStack>
        </Card>
        {/* Remaining Budget */}
        <Card background="bg-surface-secondary">
          <InlineStack align="space-between">
            <BlockStack gap={"300"}>
              <Text as="h2" variant="headingMd">
                {"Remaining Budget"}
              </Text>
              <Text as="h2" variant="heading2xl">
                <span className="text-green-600 ">${remainingBudget}</span>
              </Text>
            </BlockStack>
            <BlockStack align="center">
              <WalletIcon
                style={{
                  width: "56px",
                  height: "56px",
                  fill: "green",
                  padding: "12px",
                  background: "#E3F1DF",
                  borderRadius: "50%",
                }}
              />
            </BlockStack>
          </InlineStack>
        </Card>
        {/* Monthly Budget */}
        <Card background="bg-surface-secondary">
          <InlineStack align="space-between">
            <BlockStack gap={"300"}>
              <Text as="h2" variant="headingMd">
                {"Monthly Budget"}
              </Text>

              {isBudgetEdit ? (
                <InlineStack gap={100}>
                  <input
                    onChange={(e) => onChangeHandler(e.target.value)}
                    value={editBudgetValue}
                    type="number"
                    className="border max-w-24 text-3xl rounded-md text-blue-700 border-blue-600"
                  />
                  <Button
                    loading={budgetSubmitMutation.isPending}
                    variant="primary"
                    onClick={() => {
                      isBudgetEdit
                        ? budgetSubmitMutation.mutate()
                        : setIsBudgetEdit((prev) => !prev);
                    }}
                  >
                    <Icon source={CheckIcon} tone="success" />
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={() => {
                      onChangeHandler(user.budget);
                      setIsBudgetEdit(false);
                    }}
                  >
                    <Icon source={XIcon} tone="subdued" />
                  </Button>
                </InlineStack>
              ) : (
                <Text as="h2" variant="heading2xl">
                  <span className="text-blue-600 ">${monthlyBudget}</span>
                </Text>
              )}
            </BlockStack>

            <BlockStack align="center">
              <InlineStack gap="200" align="center">
                {!isBudgetEdit && (
                  <Button
                    variant="plain"
                    tone="success"
                    onClick={() => {
                      setIsBudgetEdit((prev) => !prev);
                    }}
                  >
                    <div className="hover:rotate-180 duration-300">
                      <Icon source={SettingsIcon} tone="emphasis" />
                    </div>
                  </Button>
                )}
                <TrendingUpIcon className="bg-blue-100 text-blue-600 rounded-full w-14 h-14 p-3" />
              </InlineStack>
            </BlockStack>
          </InlineStack>
        </Card>
      </div>
      {/* Budget Progress */}
      <Card background="bg-surface-secondary">
        <BlockStack gap={300}>
          <BlockStack align="center">
            <InlineStack>
              <DollarSignIcon />
              <Text as="h2" variant="headingXl" fontWeight="regular">
                Monthly Budget
              </Text>
            </InlineStack>
          </BlockStack>

          <BlockStack align="center">
            <InlineStack align="space-between">
              <Text as="h2" variant="headingMd" fontWeight="regular">
                Spent: ${totalSpent}
              </Text>

              <Text as="h2" variant="headingMd" fontWeight="regular">
                Budget: ${monthlyBudget}
              </Text>
            </InlineStack>
          </BlockStack>
          <ProgressBar progress={spentPresent.toString()} size="small" />
          <InlineStack align="center">
            <Text as="h2" variant="headingMd" fontWeight="regular">
              {(100 - spentPresent).toFixed(2)}% remaining
            </Text>
          </InlineStack>
        </BlockStack>
      </Card>
    </div>
  );
};

export default BudgetSummary;
