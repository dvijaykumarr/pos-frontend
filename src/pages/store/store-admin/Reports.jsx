import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import {
  getMonthlySales,
  getSalesByCategory,
} from "@/Redux Toolkit/features/storeAnalytics/storeAnalyticsThunks";
import { useToast } from "@/components/ui/use-toast";

const COLORS = ["#0f766e", "#2563eb", "#f59e0b", "#ec4899", "#8b5cf6"];

export default function Reports() {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { userProfile } = useSelector((state) => state.user);
  const { store } = useSelector((state) => state.store);
  const { monthlySales, salesByCategory, loading } = useSelector((state) => state.storeAnalytics);

  const storeAdminId =
    store?.storeAdmin?.id ||
    (userProfile?.role === "ROLE_STORE_ADMIN" ? userProfile?.id : null);

  useEffect(() => {
    if (storeAdminId) {
      fetchReportsData();
    }
  }, [storeAdminId]);

  const fetchReportsData = async () => {
    try {
      await Promise.all([
        dispatch(getMonthlySales(storeAdminId)).unwrap(),
        dispatch(getSalesByCategory(storeAdminId)).unwrap(),
      ]);
    } catch (err) {
      toast({
        title: "Error",
        description: err || "Failed to fetch reports data",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const salesData =
    monthlySales?.map((item) => ({
      name: new Date(item.date).toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      sales: Number(item.totalAmount) || 0,
    })) || [];

  const categoryData =
    salesByCategory?.map((item) => ({
      name: item.categoryName,
      value: Number(item.totalSales) || 0,
    })) || [];

  const salesConfig = {
    sales: {
      label: "Sales",
      color: "#0f766e",
    },
  };

  const categoryConfig = categoryData.reduce((config, item, index) => {
    config[item.name] = {
      label: item.name,
      color: COLORS[index % COLORS.length],
    };
    return config;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Monthly sales trajectory and category revenue performance across your store.
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Monthly Sales Trend</CardTitle>
            <CardDescription>Last 12 months store revenue</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[290px] flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="mt-2 text-sm text-gray-500">Loading chart data...</p>
                </div>
              </div>
            ) : salesData.length > 0 ? (
              <ChartContainer config={salesConfig} className="aspect-auto h-[290px] w-full">
                <BarChart data={salesData} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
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
                    width={64}
                    tickFormatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
                  />
                  <ChartTooltip
                    cursor={{ fill: "rgba(15, 118, 110, 0.08)" }}
                    content={({ active, payload }) => (
                      <ChartTooltipContent
                        active={active}
                        payload={payload}
                        formatter={(value) => [formatCurrency(value), "Sales"]}
                      />
                    )}
                  />
                  <Bar
                    dataKey="sales"
                    fill="var(--color-sales)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={52}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="h-[290px] flex items-center justify-center border border-dashed rounded-lg">
                <p className="text-sm text-muted-foreground">No sales data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Sales by Category</CardTitle>
            <CardDescription>Revenue share across product categories</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[290px] flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="mt-2 text-sm text-gray-500">Loading chart data...</p>
                </div>
              </div>
            ) : categoryData.length > 0 ? (
              <ChartContainer config={categoryConfig} className="aspect-auto h-[290px] w-full">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="46%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={3}
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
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
                          formatCurrency(value),
                          item?.payload?.name || name,
                        ]}
                      />
                    )}
                  />
                  <ChartLegend content={({ payload }) => <ChartLegendContent payload={payload} />} />
                </PieChart>
              </ChartContainer>
            ) : (
              <div className="h-[290px] flex items-center justify-center border border-dashed rounded-lg">
                <p className="text-sm text-muted-foreground">No category data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
