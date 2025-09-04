import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from "date-fns";
import {
  DollarSign,
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  CreditCard,
  PiggyBank,
  BarChart3,
  Calendar,
  Receipt,
  Settings,
  Filter,
  Search,
  Download,
  Upload,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle,
  Zap,
  Building,
  ShoppingCart,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";

// Types from schema
import type { 
  FinancialAccount, 
  InsertFinancialAccount,
  Transaction, 
  InsertTransaction,
  Budget, 
  InsertBudget,
  ExpenseCategory, 
  InsertExpenseCategory,
  FinancialGoal, 
  InsertFinancialGoal,
  InvestmentPortfolio,
  InsertInvestmentPortfolio,
  Investment,
  InsertInvestment
} from "@shared/schema";

// Enhanced interfaces
interface AccountWithBalance extends FinancialAccount {
  totalTransactions: number;
  monthlyChange: number;
  recentTransactions: Transaction[];
}

interface CategoryWithBudget extends ExpenseCategory {
  budgetAmount?: number;
  spentAmount: number;
  budgetProgress?: number;
  isOverBudget?: boolean;
}

interface BudgetWithCategory extends Budget {
  category?: ExpenseCategory;
  spentAmount: number;
  remainingAmount: number;
  progress: number;
  isOverBudget: boolean;
}

interface FinancialStats {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  netWorth: number;
  savingsRate: number;
  budgetUtilization: number;
  goalProgress: number;
  investmentReturns: number;
}

export default function Finance() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM'));
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false);
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false);
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [showBalances, setShowBalances] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form instances
  const accountForm = useForm();
  const transactionForm = useForm();
  const budgetForm = useForm();
  const goalForm = useForm();

  // Fetch financial data
  const { data: accounts = [] } = useQuery<AccountWithBalance[]>({
    queryKey: ["/api/financial/accounts"],
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/financial/transactions", selectedDate],
  });

  const { data: budgets = [] } = useQuery<BudgetWithCategory[]>({
    queryKey: ["/api/financial/budgets", selectedDate],
  });

  const { data: categories = [] } = useQuery<CategoryWithBudget[]>({
    queryKey: ["/api/financial/categories"],
  });

  const { data: goals = [] } = useQuery<FinancialGoal[]>({
    queryKey: ["/api/financial/goals"],
  });

  const { data: stats } = useQuery<FinancialStats>({
    queryKey: ["/api/financial/stats", selectedDate],
  });

  const { data: portfolios = [] } = useQuery<InvestmentPortfolio[]>({
    queryKey: ["/api/financial/portfolios"],
  });

  // Mutations
  const createAccountMutation = useMutation({
    mutationFn: async (data: InsertFinancialAccount) => {
      return await apiRequest('POST', '/api/financial/accounts', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/financial'] });
      toast({ title: "Success", description: "Account created successfully" });
      setIsAccountDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create account", variant: "destructive" });
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: async (data: InsertTransaction) => {
      return await apiRequest('POST', '/api/financial/transactions', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/financial'] });
      toast({ title: "Success", description: "Transaction created successfully" });
      setIsTransactionDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create transaction", variant: "destructive" });
    },
  });

  const createBudgetMutation = useMutation({
    mutationFn: async (data: InsertBudget) => {
      return await apiRequest('POST', '/api/financial/budgets', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/financial'] });
      toast({ title: "Success", description: "Budget created successfully" });
      setIsBudgetDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create budget", variant: "destructive" });
    },
  });

  // Form submission handlers
  const onAccountSubmit = (data: any) => {
    createAccountMutation.mutate({
      name: data.name,
      type: data.type,
      balance: parseFloat(data.balance) || 0,
      institution: data.institution,
      currency: 'USD',
      isActive: true
    });
  };

  const onTransactionSubmit = (data: any) => {
    createTransactionMutation.mutate({
      accountId: data.accountId,
      type: data.type,
      amount: parseFloat(data.amount),
      description: data.description,
      transactionDate: new Date(),
      currency: 'USD'
    });
  };

  const onBudgetSubmit = (data: any) => {
    createBudgetMutation.mutate({
      name: data.name,
      amount: parseFloat(data.amount),
      period: data.period || 'monthly',
      startDate: new Date(),
      isActive: true
    });
  };

  const onGoalSubmit = (data: any) => {
    createGoalMutation.mutate({
      name: data.name,
      type: data.type,
      targetAmount: parseFloat(data.targetAmount),
      currentAmount: parseFloat(data.currentAmount) || 0,
      description: data.description,
      priority: data.priority || 'medium',
      isActive: true
    });
  };

  // Helper functions
  const formatCurrency = (amount: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking': return <Wallet className="h-5 w-5" />;
      case 'savings': return <PiggyBank className="h-5 w-5" />;
      case 'credit_card': return <CreditCard className="h-5 w-5" />;
      case 'investment': return <TrendingUp className="h-5 w-5" />;
      default: return <DollarSign className="h-5 w-5" />;
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'income': return <ArrowUpRight className="h-4 w-4 text-green-600" />;
      case 'expense': return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      case 'transfer': return <ArrowUpRight className="h-4 w-4 text-blue-600" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 space-y-8">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-6 border border-green-200 dark:border-green-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Main Header Info */}
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-xl">
              <DollarSign className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">💰 Financial Management</h1>
              <p className="text-muted-foreground mt-1">Complete financial tracking, budgeting, and investment management</p>
              <div className="flex items-center gap-4 mt-2">
                <Badge variant="secondary" className="text-xs">
                  <Calendar className="h-3 w-3 mr-1" />
                  {format(new Date(), 'MMMM yyyy')}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Wallet className="h-3 w-3 mr-1" />
                  {accounts.length} accounts
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Target className="h-3 w-3 mr-1" />
                  {goals.length} financial goals
                </Badge>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <Dialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700" data-testid="button-add-transaction">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Transaction
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add Transaction</DialogTitle>
                </DialogHeader>
                <form onSubmit={transactionForm.handleSubmit(onTransactionSubmit)} className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Type</Label>
                    <Select value={transactionForm.watch('type')} onValueChange={(value) => transactionForm.setValue('type', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expense</SelectItem>
                        <SelectItem value="transfer">Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Amount</Label>
                    <Input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00" 
                      {...transactionForm.register('amount', { required: true })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Description</Label>
                    <Input 
                      placeholder="Transaction description" 
                      {...transactionForm.register('description', { required: true })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Account</Label>
                    <Select value={transactionForm.watch('accountId')} onValueChange={(value) => transactionForm.setValue('accountId', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            {account.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" disabled={createTransactionMutation.isPending}>
                    {createTransactionMutation.isPending ? 'Adding...' : 'Add Transaction'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isAccountDialogOpen} onOpenChange={setIsAccountDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-add-account">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Account
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add Financial Account</DialogTitle>
                </DialogHeader>
                <form onSubmit={accountForm.handleSubmit(onAccountSubmit)} className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Account Name</Label>
                    <Input 
                      placeholder="e.g., Chase Checking" 
                      {...accountForm.register('name', { required: true })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Account Type</Label>
                    <Select value={accountForm.watch('type')} onValueChange={(value) => accountForm.setValue('type', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="checking">Checking</SelectItem>
                        <SelectItem value="savings">Savings</SelectItem>
                        <SelectItem value="credit_card">Credit Card</SelectItem>
                        <SelectItem value="investment">Investment</SelectItem>
                        <SelectItem value="cash">Cash</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Initial Balance</Label>
                    <Input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00" 
                      {...accountForm.register('balance')}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Institution</Label>
                    <Input 
                      placeholder="Bank name" 
                      {...accountForm.register('institution')}
                    />
                  </div>
                  <Button type="submit" disabled={createAccountMutation.isPending}>
                    {createAccountMutation.isPending ? 'Creating...' : 'Create Account'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isBudgetDialogOpen} onOpenChange={setIsBudgetDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-create-budget">
                  <Target className="h-4 w-4 mr-2" />
                  Create Budget
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Budget</DialogTitle>
                </DialogHeader>
                <form onSubmit={budgetForm.handleSubmit(onBudgetSubmit)} className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Budget Name</Label>
                    <Input 
                      placeholder="e.g., Monthly Groceries" 
                      {...budgetForm.register('name', { required: true })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Amount</Label>
                    <Input 
                      type="number" 
                      step="0.01"
                      placeholder="500.00" 
                      {...budgetForm.register('amount', { required: true })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Period</Label>
                    <Select value={budgetForm.watch('period')} onValueChange={(value) => budgetForm.setValue('period', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" disabled={createBudgetMutation.isPending}>
                    {createBudgetMutation.isPending ? 'Creating...' : 'Create Budget'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" data-testid="button-financial-reports">
              <BarChart3 className="h-4 w-4 mr-2" />
              Reports
            </Button>
            
            <Dialog open={isGoalDialogOpen} onOpenChange={setIsGoalDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-create-goal">
                  <PiggyBank className="h-4 w-4 mr-2" />
                  Add Goal
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Financial Goal</DialogTitle>
                </DialogHeader>
                <form onSubmit={goalForm.handleSubmit(onGoalSubmit)} className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Goal Name</Label>
                    <Input 
                      placeholder="e.g., Emergency Fund" 
                      {...goalForm.register('name', { required: true })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Goal Type</Label>
                    <Select value={goalForm.watch('type')} onValueChange={(value) => goalForm.setValue('type', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="savings">Savings</SelectItem>
                        <SelectItem value="debt_payoff">Debt Payoff</SelectItem>
                        <SelectItem value="investment">Investment</SelectItem>
                        <SelectItem value="emergency_fund">Emergency Fund</SelectItem>
                        <SelectItem value="purchase">Purchase</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Target Amount</Label>
                    <Input 
                      type="number" 
                      step="0.01"
                      placeholder="10000.00" 
                      {...goalForm.register('targetAmount', { required: true })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Current Amount</Label>
                    <Input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00" 
                      {...goalForm.register('currentAmount')}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Description</Label>
                    <Textarea 
                      placeholder="Goal description..." 
                      {...goalForm.register('description')}
                    />
                  </div>
                  <Button type="submit" disabled={createAccountMutation.isPending}>
                    {createAccountMutation.isPending ? 'Creating...' : 'Create Goal'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" data-testid="button-import-export">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </div>
        </div>

        {/* Privacy Toggle */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-green-200 dark:border-green-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowBalances(!showBalances)}
            className="text-muted-foreground hover:text-foreground"
          >
            {showBalances ? <Eye className="h-4 w-4 mr-1" /> : <EyeOff className="h-4 w-4 mr-1" />}
            {showBalances ? 'Hide Balances' : 'Show Balances'}
          </Button>
        </div>
      </div>

      {/* Financial Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {showBalances ? formatCurrency(stats?.totalBalance || 0) : '••••••'}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.monthlyChange && stats.monthlyChange > 0 ? '+' : ''}{stats?.monthlyChange?.toFixed(1)}% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {showBalances ? formatCurrency(stats?.monthlyIncome || 0) : '••••••'}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {showBalances ? formatCurrency(stats?.monthlyExpenses || 0) : '••••••'}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
            <PiggyBank className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats?.savingsRate?.toFixed(1) || 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Of monthly income
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="accounts" data-testid="tab-accounts">Accounts</TabsTrigger>
          <TabsTrigger value="transactions" data-testid="tab-transactions">Transactions</TabsTrigger>
          <TabsTrigger value="budgets" data-testid="tab-budgets">Budgets</TabsTrigger>
          <TabsTrigger value="goals" data-testid="tab-goals">Goals</TabsTrigger>
          <TabsTrigger value="investments" data-testid="tab-investments">Investments</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Accounts Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Account Summary</CardTitle>
                <CardDescription>Your financial accounts at a glance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {accounts.slice(0, 4).map((account) => (
                    <div key={account.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getAccountIcon(account.type)}
                        <div>
                          <p className="font-medium">{account.name}</p>
                          <p className="text-sm text-muted-foreground capitalize">{account.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {showBalances ? formatCurrency(account.balance) : '••••••'}
                        </p>
                        {account.monthlyChange !== 0 && (
                          <p className={`text-sm ${account.monthlyChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {account.monthlyChange > 0 ? '+' : ''}{account.monthlyChange?.toFixed(1)}%
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Budget Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Budget Summary</CardTitle>
                <CardDescription>Monthly budget progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {budgets.slice(0, 4).map((budget) => (
                    <div key={budget.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{budget.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(budget.spentAmount)} / {formatCurrency(budget.amount)}
                        </p>
                      </div>
                      <Progress 
                        value={budget.progress} 
                        className={`h-2 ${budget.isOverBudget ? 'bg-red-100' : 'bg-gray-100'}`}
                      />
                      {budget.isOverBudget && (
                        <p className="text-xs text-red-600 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Over budget by {formatCurrency(budget.spentAmount - budget.amount)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest financial activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions.slice(0, 8).map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(transaction.type)}
                      <div>
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(transaction.transactionDate), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${
                        transaction.type === 'income' ? 'text-green-600' : 
                        transaction.type === 'expense' ? 'text-red-600' : 'text-blue-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : transaction.type === 'expense' ? '-' : ''}
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Accounts Tab */}
        <TabsContent value="accounts" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map((account) => (
              <Card key={account.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getAccountIcon(account.type)}
                      <CardTitle className="text-lg">{account.name}</CardTitle>
                    </div>
                    <Badge variant="outline" className="capitalize">{account.type}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Balance</p>
                      <p className="text-2xl font-bold">
                        {showBalances ? formatCurrency(account.balance) : '••••••'}
                      </p>
                    </div>
                    {account.institution && (
                      <div>
                        <p className="text-sm text-muted-foreground">Institution</p>
                        <p className="font-medium">{account.institution}</p>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Transactions</span>
                      <span>{account.totalTransactions}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Other tabs would be implemented similarly */}
        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>Manage your financial transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Transaction management coming soon</p>
                <p className="text-sm">Full transaction history and filtering</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budgets" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget Management</CardTitle>
              <CardDescription>Create and track your spending budgets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Budget management coming soon</p>
                <p className="text-sm">Set spending limits and track progress</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Financial Goals</CardTitle>
              <CardDescription>Track your savings and financial objectives</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Financial goals coming soon</p>
                <p className="text-sm">Set and track your financial targets</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="investments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Investment Portfolio</CardTitle>
              <CardDescription>Track your investments and performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Investment tracking coming soon</p>
                <p className="text-sm">Monitor your portfolio performance</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}