import React, { useCallback, useContext, useState } from "react";
import {
  BlockStack,
  Button,
  Card,
  EmptyState,
  FormLayout,
  Icon,
  InlineStack,
  LegacyCard,
  LegacyTabs,
  Select,
  Text,
  TextField,
} from "@shopify/polaris";
import {
  PlusIcon,
  CalendarCheckIcon,
  CategoriesIcon,
  CollectionIcon,
} from "@shopify/polaris-icons";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ExpenseContext from "../contexts/ExpenseContext";

const addExpense = (expense) => {
  return () =>
    axios.post("http://localhost:2100/expense", expense, {
      withCredentials: true,
    });
};

const ExpenseManager = () => {
  const { allExpense: expenses } = useContext(ExpenseContext);

  // Tab Selector
  const [selected, setSelected] = useState(0);
  const handleTabChange = useCallback(
    (selectedTabIndex) => setSelected(selectedTabIndex),
    []
  );
  const tabs = [
    {
      id: "1",
      content: (
        <span className="flex gap-1 justify-center items-center font-semibold tracking-wider">
          <Icon source={PlusIcon} tone="base" /> Add Expense
        </span>
      ),
    },
    {
      id: "2",
      content: (
        <span className="flex gap-1 justify-center items-center font-semibold tracking-wider">
          <Icon source={CalendarCheckIcon} tone="base" /> Recent Expenses
        </span>
      ),
    },
    {
      id: "3",
      content: (
        <span className="flex gap-1 justify-center items-center font-semibold tracking-wider">
          <Icon source={CategoriesIcon} tone="base" /> Categories
        </span>
      ),
    },
  ];

  // Amount
  const [amount, setAmount] = useState(0);
  const handleChangeAmount = useCallback((value) => setAmount(value), []);
  // Selector
  const [category, setCategory] = useState("");
  const handleSelectChange = useCallback((value) => setCategory(value), []);
  const options = [
    { label: "Select category", value: "" },
    { label: "Food & Dining", value: "food" },
    { label: "Transportation", value: "transport" },
    { label: "Shopping", value: "shopping" },
    { label: "Entertainment", value: "entertainment" },
    { label: "Bills & Utilities", value: "bills" },
    { label: "Healthcare", value: "healthcare" },
    { label: "Other", value: "other" },
  ];
  //Description
  const [description, setDescription] = useState("");
  const handleChangeDescription = useCallback(
    (newValue) => setDescription(newValue),
    []
  );

  // Use Mutation
  const navigate = useNavigate();
  const [newExpense, setNewExpense] = useState({});
  const queryClient = useQueryClient();
  const expenseMutation = useMutation({
    mutationFn: addExpense(newExpense),
    onSuccess: () => {
      console.log("success add new expense");
      setAmount(0);
      setCategory("");
      setDescription("");
      queryClient.invalidateQueries("expense");
    },
    onError: () => {
      console.log("error add new expense");
      navigate("/account");
    },
  });

  // Expense Submit
  const [fieldError, setFieldError] = useState({
    amount: "",
    category: "",
    description: "",
  });

  async function handleExpenseSubmit() {
    setFieldError({
      amount: "",
      category: "",
      description: "",
    });
    const expense = {
      amount: amount,
      category: category.trim(),
      description: description.trim(),
    };

    if (expense.amount <= 0) {
      setFieldError((prev) => ({ ...prev, amount: "Amount is required!" }));
      return;
    }
    if (expense.category === "") {
      setFieldError((prev) => ({ ...prev, category: "Category is required!" }));
      return;
    }
    if (expense.description === "") {
      setFieldError((prev) => ({
        ...prev,
        description: "Description is required!",
      }));
      return;
    }

    setNewExpense(expense);
    expenseMutation.mutate();
  }

  // Category wise Amount

  let categoryWiseAmount =
    expenses.length > 0 &&
    expenses.reduce((acc, expense) => {
      const { category, amount } = expense;
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {});

  return (
    <LegacyCard>
      <LegacyTabs tabs={tabs} selected={selected} onSelect={handleTabChange}>
        {selected === 0 && (
          <LegacyCard.Section>
            <div className="flex flex-row justify-items-start gap-1 text-lg mb-3 text-stone-900 items-center">
              <span>
                <Icon source={PlusIcon} tone="inherit" />
              </span>
              Add Expense
            </div>
            <FormLayout>
              <FormLayout.Group>
                <TextField
                  label="Amount"
                  type="number"
                  error={fieldError.amount || false}
                  value={amount}
                  onChange={handleChangeAmount}
                  prefix="$"
                  autoComplete="off"
                />
                <div>
                  <div className="mb-1">Category</div>
                  <Select
                    label={<Icon source={CollectionIcon} tone="base" />}
                    labelInline
                    options={options}
                    error={fieldError.category || false}
                    onChange={handleSelectChange}
                    value={category}
                  />
                </div>
              </FormLayout.Group>
              <TextField
                label="Description"
                value={description}
                onChange={handleChangeDescription}
                error={fieldError.description || false}
                autoComplete="off"
                placeholder="What did you spend on?"
              />

              <Button
                variant="primary"
                loading={expenseMutation.isPending}
                fullWidth
                onClick={handleExpenseSubmit}
              >
                <span className="flex gap-1 justify-center items-center font-semibold tracking-wider">
                  <Icon source={PlusIcon} tone="base" /> Add Expense
                </span>
              </Button>
            </FormLayout>
          </LegacyCard.Section>
        )}
        {selected === 1 && (
          <LegacyCard.Section>
            <div className="flex flex-row justify-items-start gap-1 text-lg mb-3 text-stone-900 items-center">
              <span>
                <Icon source={CalendarCheckIcon} tone="inherit" />
              </span>
              Recent Expense
            </div>
            <div className="flex flex-col gap-4">
              {expenses.length > 0 &&
                expenses.map((expense) => (
                  <Card key={expense._id} background="bg-surface-secondary">
                    <InlineStack align="space-between">
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          {expense.description}
                        </Text>
                        <Text as="h2" variant="bodyMd">
                          {expense.category.toUpperCase()}
                          {"  "} ◈{new Date(expense.createdAt).toLocaleString()}
                        </Text>
                      </BlockStack>
                      <BlockStack align="center">
                        <Text as="h2" tone="critical" variant="headingMd">
                          -${expense.amount.toFixed(2)}
                        </Text>
                      </BlockStack>
                    </InlineStack>
                  </Card>
                ))}
              {expenses.length <= 0 && (
                <LegacyCard>
                  <EmptyState
                    action={{
                      content: "Add Expanse",
                      onAction: () => setSelected(0),
                    }}
                    heading="There is No Expense Available"
                    image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                  >
                    <p>
                      Add and track your expenses to take control of your
                      finances.
                    </p>
                  </EmptyState>
                </LegacyCard>
              )}
            </div>
          </LegacyCard.Section>
        )}
        {selected === 2 && (
          <LegacyCard.Section>
            <div className="flex flex-row justify-items-start gap-1 text-lg mb-3 text-stone-900 items-center">
              <span>
                <Icon source={CategoriesIcon} tone="inherit" />
              </span>
              Categories
            </div>
            <div className="flex flex-col gap-4">
              {Object.keys(categoryWiseAmount).length > 0 &&
                Object.keys(categoryWiseAmount).map((c) => (
                  <Card key={c} background="bg-surface-secondary">
                    <InlineStack align="space-between">
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          {c.toLocaleUpperCase()}
                        </Text>
                        <Text as="h2" variant="bodyMd">
                          ${categoryWiseAmount[c]} spent
                        </Text>
                      </BlockStack>
                      <BlockStack align="center">
                        <Text as="h2" tone="critical" variant="headingLg">
                          ${categoryWiseAmount[c]}
                        </Text>
                      </BlockStack>
                    </InlineStack>
                  </Card>
                ))}
              {Object.keys(categoryWiseAmount).length <= 0 && (
                <LegacyCard>
                  <EmptyState
                    action={{
                      content: "Add Expanse",
                      onAction: () => setSelected(0),
                    }}
                    heading="There is No Expense Available"
                    image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                  >
                    <p>
                      Add and track your expenses to take control of your
                      finances.
                    </p>
                  </EmptyState>
                </LegacyCard>
              )}
            </div>
          </LegacyCard.Section>
        )}
      </LegacyTabs>
    </LegacyCard>
  );
};

export default ExpenseManager;
