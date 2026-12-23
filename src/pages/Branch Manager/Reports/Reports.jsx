import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Download,
  FileText,
  BarChart2,
  TrendingUp,
  Users,
  IndianRupee,
  Award,
} from "lucide-react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  PieChart as RPieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import {
  getDailySalesChart,
  getPaymentBreakdown,
  getCategoryWiseSalesBreakdown,
  getTopCashiersByRevenue,
} from "@/Redux Toolkit/features/branchAnalytics/branchAnalyticsThunks";
import { useToast } from "@/components/ui/use-toast";

const COLORS = ["#0f766e", "#2563eb", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4"];

const formatShortDate = (dateStr) => {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
};

const formatCompactCurrency = (value) => {
  const num = Number(value) || 0;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k`;
  return `₹${num}`;
};

const downloadCsv = (filename, headers, rows) => {
  const escapeCell = (cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`;
  const csv = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const EmptyChartState = ({ message }) => (
  <div className="flex h-[260px] w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
    {message}
  </div>
);

const Reports = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [daysRange, setDaysRange] = useState("7");
  const branchId = useSelector((state) => state.branch.branch?.id);
  const {
    dailySales,
    paymentBreakdown,
    categorySales,
    topCashiers,
  } = useSelector((state) => state.branchAnalytics);

  useEffect(() => {
    if (branchId) {
      dispatch(getDailySalesChart({ branchId, days: Number(daysRange) }));
      const today = new Date().toISOString().slice(0, 10);
      dispatch(getPaymentBreakdown({ branchId, date: today }));
      dispatch(getCategoryWiseSalesBreakdown({ branchId, date: today }));
      dispatch(getTopCashiersByRevenue(branchId));
    }
  }, [branchId, daysRange, dispatch]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const salesData = useMemo(
    () =>
      (dailySales || []).map((item) => ({
        rawDate: item.date,
        date: formatShortDate(item.date),
        sales: Number(item.totalSales) || 0,
      })),
    [dailySales]
  );

  const salesSummary = useMemo(() => {
    const total = salesData.reduce((sum, item) => sum + item.sales, 0);
    const activeDays = salesData.filter((item) => item.sales > 0).length;
    const avg = activeDays > 0 ? total / activeDays : 0;
    const peak = salesData.reduce(
      (best, item) => (item.sales > best.sales ? item : best),
      { date: "-", sales: 0 }
    );
    return { total, activeDays, avg, peak };
  }, [salesData]);

  const paymentData = useMemo(
    () =>
      (paymentBreakdown || []).map((item) => ({
        name: item.type,
        value: Number(item.percentage) || 0,
        amount: Number(item.totalAmount) || 0,
        txns: Number(item.transactionCount) || 0,
      })),
    [paymentBreakdown]
  );

  const paymentConfig = useMemo(
    () =>
      (paymentBreakdown || []).reduce((acc, item, idx) => {
        acc[item.type] = {
          label: item.type,
          color: COLORS[idx % COLORS.length],
        };
        return acc;
      }, {}),
    [paymentBreakdown]
  );

  const totalCategoryRevenue = useMemo(
    () => (categorySales || []).reduce((sum, item) => sum + (Number(item.totalSales) || 0), 0),
    [categorySales]
  );

  const categoryData = useMemo(
    () =>
      (categorySales || []).map((item) => {
        const value = Number(item.totalSales) || 0;
        const share = totalCategoryRevenue > 0 ? (value / totalCategoryRevenue) * 100 : 0;
        return {
          name: item.categoryName,
          value,
          quantity: Number(item.quantitySold) || 0,
          share,
        };
      }),
    [categorySales, totalCategoryRevenue]
  );

  const categoryConfig = useMemo(
    () =>
      (categorySales || []).reduce((acc, item, idx) => {
        acc[item.categoryName] = {
          label: item.categoryName,
          color: COLORS[idx % COLORS.length],
        };
        return acc;
      }, {}),
    [categorySales]
  );

  const cashierData = useMemo(
    () =>
      (topCashiers || []).map((item) => ({
        name: item.cashierName,
        sales: Number(item.totalRevenue) || 0,
        orders: Number(item.totalOrders) || 0,
      })),
    [topCashiers]
  );

  const cashierConfig = {
    sales: {
      label: "Revenue",
      color: "#0f766e",
    },
  };

  const salesConfig = {
    sales: {
      label: "Sales",
      color: "#0f766e",
    },
  };

  const handleExport = (type) => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (type === "sales") {
      downloadCsv(
        `branch-sales-${stamp}.csv`,
        ["Date", "Total Sales (INR)"],
        salesData.map((d) => [d.rawDate, d.sales])
      );
    } else if (type === "payments") {
      downloadCsv(
        `branch-payments-${stamp}.csv`,
        ["Payment Mode", "Percentage (%)", "Amount (INR)", "Transactions"],
        paymentData.map((p) => [p.name, p.value, p.amount, p.txns])
      );
    } else if (type === "products") {
      downloadCsv(
        `branch-category-sales-${stamp}.csv`,
        ["Category", "Revenue (INR)", "Share (%)"],
        categoryData.map((c) => [c.name, c.value, c.share.toFixed(1)])
      );
    } else if (type === "cashier") {
      downloadCsv(
        `branch-cashier-performance-${stamp}.csv`,
        ["Cashier", "Revenue (INR)"],
        cashierData.map((c) => [c.name, c.sales])
      );
    } else if (type === "all") {
      handleExport("sales");
      handleExport("payments");
      handleExport("products");
      handleExport("cashier");
    }

    toast({
      title: "Report exported",
      description: `Downloaded ${type === "all" ? "all CSV reports" : `${type} report`}.`,
    });
  };

  return (
    <div className="space-y-5 pb-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Track branch revenue trends, payment mix, category contribution, and cashier performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={daysRange} onValueChange={setDaysRange}>
            <SelectTrigger className="w-[145px] h-9 bg-background">
              <Calendar className="h-4 w-4 mr-1.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="14">Last 14 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9" onClick={() => handleExport("all")}>
            <Download className="h-4 w-4 mr-1.5" />
            Export All
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-5">
        <TabsList>
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="sales" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Sales
          </TabsTrigger>
          <TabsTrigger value="products" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Products
          </TabsTrigger>
          <TabsTrigger value="cashier" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Cashier Performance
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <CardTitle className="text-lg">Daily Sales Trend</CardTitle>
                    <CardDescription>
                      {formatCurrency(salesSummary.total)} total across {salesSummary.activeDays} active{" "}
                      {salesSummary.activeDays === 1 ? "day" : "days"}
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 h-8"
                    onClick={() => handleExport("sales")}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                {salesData.length > 0 ? (
                  <ChartContainer config={salesConfig} className="aspect-auto h-[290px] w-full">
                    <BarChart data={salesData} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis
                        dataKey="date"
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={60}
                        tickFormatter={formatCompactCurrency}
                      />
                      <ChartTooltip
                        cursor={{ fill: "rgba(15, 118, 110, 0.08)" }}
                        content={({ active, payload, label }) => (
                          <ChartTooltipContent
                            active={active}
                            payload={payload}
                            label={label}
                            formatter={(value) => [formatCurrency(value), "Sales"]}
                          />
                        )}
                      />
                      <Bar
                        dataKey="sales"
                        fill="var(--color-sales)"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={48}
                      />
                    </BarChart>
                  </ChartContainer>
                ) : (
                  <EmptyChartState message="No sales recorded in the selected period." />
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <CardTitle className="text-lg">Payment Methods</CardTitle>
                    <CardDescription>Today's collection share by payment mode</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 h-8"
                    onClick={() => handleExport("payments")}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                {paymentData.length > 0 ? (
                  <ChartContainer config={paymentConfig} className="aspect-auto h-[290px] w-full">
                    <RPieChart>
                      <Pie
                        data={paymentData}
                        cx="50%"
                        cy="46%"
                        innerRadius={52}
                        outerRadius={88}
                        paddingAngle={3}
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        dataKey="value"
                      >
                        {paymentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip
                        content={({ active, payload }) => (
                          <ChartTooltipContent
                            active={active}
                            payload={payload}
                            formatter={(value, name, item) => [
                              `${Number(value).toFixed(1)}% (${formatCurrency(item?.payload?.amount)})`,
                              item?.payload?.name || name,
                            ]}
                          />
                        )}
                      />
                      <ChartLegend content={({ payload }) => <ChartLegendContent payload={payload} />} />
                    </RPieChart>
                  </ChartContainer>
                ) : (
                  <EmptyChartState message="No payment transactions recorded today." />
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Sales Tab */}
        <TabsContent value="sales" className="mt-0 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Total Sales ({daysRange}d)
                  </p>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(salesSummary.total)}</p>
                </div>
                <div className="p-2.5 rounded-full bg-emerald-50 text-emerald-700">
                  <IndianRupee className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Daily Average
                  </p>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(salesSummary.avg)}</p>
                </div>
                <div className="p-2.5 rounded-full bg-blue-50 text-blue-700">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Peak Day ({salesSummary.peak.date})
                  </p>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(salesSummary.peak.sales)}</p>
                </div>
                <div className="p-2.5 rounded-full bg-amber-50 text-amber-700">
                  <Award className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <CardTitle className="text-lg">Sales Performance</CardTitle>
                  <CardDescription>Daily net sales revenue for the last {daysRange} days</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 h-8"
                  onClick={() => handleExport("sales")}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {salesData.length > 0 ? (
                <ChartContainer config={salesConfig} className="aspect-auto h-[300px] w-full">
                  <BarChart data={salesData} margin={{ top: 14, right: 24, left: 8, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      width={68}
                      tickFormatter={(value) => formatCurrency(value)}
                    />
                    <ChartTooltip
                      cursor={{ fill: "rgba(15, 118, 110, 0.08)" }}
                      content={({ active, payload, label }) => (
                        <ChartTooltipContent
                          active={active}
                          payload={payload}
                          label={label}
                          formatter={(value) => [formatCurrency(value), "Sales"]}
                        />
                      )}
                    />
                    <Bar
                      dataKey="sales"
                      fill="var(--color-sales)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={56}
                    />
                  </BarChart>
                </ChartContainer>
              ) : (
                <EmptyChartState message="No sales data available for this period." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="mt-0">
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <CardTitle className="text-lg">Product Category Performance</CardTitle>
                  <CardDescription>
                    Today's revenue breakdown across categories ({formatCurrency(totalCategoryRevenue)} total)
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 h-8"
                  onClick={() => handleExport("products")}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {categoryData.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
                  <ChartContainer config={categoryConfig} className="aspect-auto h-[290px] w-full">
                    <RPieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="46%"
                        innerRadius={52}
                        outerRadius={90}
                        paddingAngle={3}
                        labelLine={false}
                        label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip
                        content={({ active, payload }) => (
                          <ChartTooltipContent
                            active={active}
                            payload={payload}
                            formatter={(value, name, item) => [
                              `${formatCurrency(value)} (${item?.payload?.share?.toFixed(1)}%)`,
                              item?.payload?.name || name,
                            ]}
                          />
                        )}
                      />
                      <ChartLegend content={({ payload }) => <ChartLegendContent payload={payload} />} />
                    </RPieChart>
                  </ChartContainer>

                  <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
                    {categoryData.map((category, index) => (
                      <div
                        key={category.name || index}
                        className="rounded-lg border bg-muted/30 p-3.5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <div>
                            <p className="text-sm font-medium">{category.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {category.share.toFixed(1)}% of today's revenue
                            </p>
                          </div>
                        </div>
                        <p className="text-lg font-bold">{formatCurrency(category.value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyChartState message="No category sales recorded today." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cashier Performance Tab */}
        <TabsContent value="cashier" className="mt-0">
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <CardTitle className="text-lg">Cashier Performance</CardTitle>
                  <CardDescription>Top cashiers ranked by total revenue generated</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 h-8"
                  onClick={() => handleExport("cashier")}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {cashierData.length > 0 ? (
                <ChartContainer config={cashierConfig} className="aspect-auto h-[290px] w-full">
                  <BarChart
                    data={cashierData}
                    layout="vertical"
                    margin={{ top: 10, right: 28, left: 12, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis
                      type="number"
                      stroke="#64748b"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={formatCompactCurrency}
                    />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke="#64748b"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      width={120}
                    />
                    <ChartTooltip
                      cursor={{ fill: "rgba(15, 118, 110, 0.08)" }}
                      content={({ active, payload }) => (
                        <ChartTooltipContent
                          active={active}
                          payload={payload}
                          formatter={(value) => [formatCurrency(value), "Revenue"]}
                        />
                      )}
                    />
                    <Bar
                      dataKey="sales"
                      fill="var(--color-sales)"
                      radius={[0, 6, 6, 0]}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ChartContainer>
              ) : (
                <EmptyChartState message="No cashier revenue data available." />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Reports;
