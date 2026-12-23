import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSalesByBranch } from "@/Redux Toolkit/features/storeAnalytics/storeAnalyticsThunks";

const RecentSales = () => {
  const dispatch = useDispatch();
  const { userProfile } = useSelector((state) => state.user);
  const { store } = useSelector((state) => state.store);
  const { salesByBranch, loading } = useSelector((state) => state.storeAnalytics);
  const storeAdminId =
    store?.storeAdmin?.id ||
    (userProfile?.role === "ROLE_STORE_ADMIN" ? userProfile?.id : null);

  useEffect(() => {
    if (storeAdminId) {
      dispatch(getSalesByBranch(storeAdminId));
    }
  }, [dispatch, storeAdminId]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Sales by Branch</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-6 text-muted-foreground">Loading branch sales...</div>
        ) : salesByBranch && salesByBranch.length > 0 ? (
          <div className="space-y-4">
            {salesByBranch.map((sale, index) => (
              <div
                key={sale.branchName || index}
                className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium">{sale.branchName || "Branch"}</p>
                  <p className="text-sm text-muted-foreground">Total branch sales</p>
                </div>
                <p className="font-semibold">{formatCurrency(sale.totalSales)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            No branch sales recorded yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentSales;
