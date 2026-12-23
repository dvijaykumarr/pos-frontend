import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Calendar } from "lucide-react";
import {
  getSalesTrends,
  getDailySales,
} from "@/Redux Toolkit/features/storeAnalytics/storeAnalyticsThunks";
import { useToast } from "@/components/ui/use-toast";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const SalesTrend = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { salesTrends, dailySales, loading } = useSelector(
    (state) => state.storeAnalytics
  );
  const { userProfile } = useSelector((state) => state.user);
  const { store } = useSelector((state) => state.store);
  const storeAdminId =
    store?.storeAdmin?.id ||
    (userProfile?.role === "ROLE_STORE_ADMIN" ? userProfile?.id : null);
  const [period, setPeriod] = useState("daily");

  useEffect(() => {
    if (storeAdminId) {
      fetchSalesData();
    }
  }, [storeAdminId, period]);

  const fetchSalesData = async () => {
    try {
      if (period === "daily") {
        await dispatch(getDailySales(storeAdminId)).unwrap();
      } else {
        await dispatch(
          getSalesTrends({ storeAdminId, period })
        ).unwrap();
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err || "Failed to fetch sales data",
        variant: "destructive",
      });
    }
  };

  // Format currency for tooltip
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Get chart data based on period
  const getChartData = () => {
    if (period === "daily" && dailySales) {
      return dailySales.map((item) => ({
        date: new Date(item.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        sales: item.totalAmount,
      }));
    } else if (salesTrends) {
      const points = Array.isArray(salesTrends) ? salesTrends : salesTrends.points || [];
      return points.map((item) => ({
        date: item.date
          ? new Date(item.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })
          : item.period,
        sales: item.totalAmount ?? item.totalSales ?? 0,
      }));
    }
    return [];
  };

  const chartData = getChartData();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold">Sales Trend</CardTitle>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="mt-2 text-gray-500">Loading sales data...</p>
            </div>
          </div>
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                width={64}
                tickFormatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(value), "Sales"]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: "#10b981" }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <TrendingUp className="w-16 h-16 text-emerald-500 mx-auto" />
              <p className="mt-2 text-gray-500">No sales data available</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SalesTrend;
