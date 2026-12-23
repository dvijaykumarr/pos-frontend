import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmployeeForm } from "../../store/Employee";
import { Plus, Loader2 } from "lucide-react";
import api from "@/utils/api";

export const AddEmployeeDialog = ({
  isAddDialogOpen,
  setIsAddDialogOpen,
  handleAddEmployee,
  roles,
}) => (
  <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
    <DialogTrigger asChild>
      <Button className="bg-emerald-600 hover:bg-emerald-700">
        <Plus className="mr-2 h-4 w-4" /> Add Employee
      </Button>
    </DialogTrigger>
    <DialogContent className="max-h-[85vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Add New Employee</DialogTitle>
      </DialogHeader>
      <EmployeeForm
        initialData={null}
        onSubmit={handleAddEmployee}
        roles={roles}
      />
    </DialogContent>
  </Dialog>
);

export const EditEmployeeDialog = ({
  isEditDialogOpen,
  setIsEditDialogOpen,
  selectedEmployee,
  handleEditEmployee,
  roles,
}) =>
  selectedEmployee && (
    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Employee</DialogTitle>
        </DialogHeader>
        <EmployeeForm
          initialData={
            selectedEmployee
              ? {
                  ...selectedEmployee,
                  branchId: selectedEmployee.branchId || "",
                }
              : null
          }
          onSubmit={handleEditEmployee}
          roles={roles}
        />
      </DialogContent>
    </Dialog>
  );

export const ResetPasswordDialog = ({
  isResetPasswordDialogOpen,
  setIsResetPasswordDialogOpen,
  selectedEmployee,
  handleResetPassword,
}) => {
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isResetPasswordDialogOpen) {
      setNewPassword("");
      setError("");
      setSaving(false);
    }
  }, [isResetPasswordDialogOpen, selectedEmployee]);

  if (!selectedEmployee) return null;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await handleResetPassword(newPassword);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={isResetPasswordDialogOpen}
      onOpenChange={setIsResetPasswordDialogOpen}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset Password</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">
            Set a new password for{" "}
            <strong className="text-foreground">
              {selectedEmployee.fullName || selectedEmployee.email}
            </strong>
            .
          </p>
          <div className="space-y-2">
            <Label htmlFor="reset-password-input">New Password</Label>
            <Input
              id="reset-password-input"
              type="password"
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsResetPasswordDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Updating..." : "Reset Password"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export const PerformanceDialog = ({
  isPerformanceDialogOpen,
  setIsPerformanceDialogOpen,
  selectedEmployee,
  branchId,
}) => {
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (!isPerformanceDialogOpen || !selectedEmployee?.id) return;

    let cancelled = false;
    const loadPerformance = async () => {
      setLoading(true);
      try {
        if (selectedEmployee.role === "ROLE_BRANCH_CASHIER") {
          const [ordersRes, refundsRes, shiftsRes] = await Promise.all([
            api.get(`/api/orders/cashier/${selectedEmployee.id}`),
            api.get(`/api/refunds/cashier/${selectedEmployee.id}`),
            api.get(`/api/shift-reports/cashier/${selectedEmployee.id}`),
          ]);
          const orders = Array.isArray(ordersRes.data) ? ordersRes.data : [];
          const refunds = Array.isArray(refundsRes.data) ? refundsRes.data : [];
          const shifts = Array.isArray(shiftsRes.data) ? shiftsRes.data : [];
          const totalSales = orders.reduce(
            (sum, o) => sum + (Number(o.totalAmount) || 0),
            0
          );
          const avgOrder = orders.length > 0 ? totalSales / orders.length : 0;

          if (!cancelled) {
            setMetrics({
              type: "cashier",
              ordersCount: orders.length,
              totalSales,
              avgOrder,
              refundsCount: refunds.length,
              shiftsCount: shifts.length,
              recentOrders: orders.slice(-5).reverse(),
            });
          }
        } else {
          const targetBranchId = selectedEmployee.branchId ?? branchId;
          const [invRes, ordRes] = await Promise.all([
            targetBranchId
              ? api.get(`/api/inventories/branch/${targetBranchId}`)
              : Promise.resolve({ data: [] }),
            targetBranchId
              ? api.get(`/api/orders/branch/${targetBranchId}`)
              : Promise.resolve({ data: [] }),
          ]);
          const inventories = Array.isArray(invRes.data) ? invRes.data : [];
          const orders = Array.isArray(ordRes.data) ? ordRes.data : [];
          const totalUnits = inventories.reduce(
            (sum, i) => sum + (Number(i.quantity) || 0),
            0
          );
          const lowStockCount = inventories.filter(
            (i) => (Number(i.quantity) || 0) <= 5
          ).length;

          if (!cancelled) {
            setMetrics({
              type: "manager",
              inventoryItems: inventories.length,
              totalUnits,
              lowStockCount,
              branchOrdersCount: orders.length,
              recentOrders: orders.slice(-5).reverse(),
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          setMetrics({ error: err?.uiMessage || "Unable to load metrics." });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPerformance();
    return () => {
      cancelled = true;
    };
  }, [isPerformanceDialogOpen, selectedEmployee, branchId]);

  if (!selectedEmployee) return null;

  const handleExport = () => {
    if (!metrics || metrics.error) return;
    const rows =
      metrics.type === "cashier"
        ? [
            ["Employee", selectedEmployee.fullName],
            ["Role", selectedEmployee.role],
            ["Orders Processed", metrics.ordersCount],
            ["Total Sales", metrics.totalSales.toFixed(2)],
            ["Avg Order Value", metrics.avgOrder.toFixed(2)],
            ["Refunds Processed", metrics.refundsCount],
            ["Shifts Completed", metrics.shiftsCount],
          ]
        : [
            ["Employee", selectedEmployee.fullName],
            ["Role", selectedEmployee.role],
            ["Inventory SKUs", metrics.inventoryItems],
            ["Total Stock Units", metrics.totalUnits],
            ["Low Stock Items", metrics.lowStockCount],
            ["Branch Orders", metrics.branchOrdersCount],
          ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(selectedEmployee.fullName || "employee")
      .replace(/\s+/g, "_")
      .toLowerCase()}_performance.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog
      open={isPerformanceDialogOpen}
      onOpenChange={setIsPerformanceDialogOpen}
    >
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Performance Summary -{" "}
            {selectedEmployee.fullName || selectedEmployee.email}
          </DialogTitle>
        </DialogHeader>
        <div className="py-2">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Loading live performance data...
            </div>
          ) : metrics?.error ? (
            <div className="py-8 text-center text-red-500">{metrics.error}</div>
          ) : metrics?.type === "cashier" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                  <CardContent className="p-4 text-center">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Orders Processed
                    </h3>
                    <p className="text-2xl font-bold mt-1">
                      {metrics.ordersCount}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Shifts: {metrics.shiftsCount} • Refunds:{" "}
                      {metrics.refundsCount}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Total Sales
                    </h3>
                    <p className="text-2xl font-bold mt-1">
                      ₹{metrics.totalSales.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      All completed orders
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Avg. Order Value
                    </h3>
                    <p className="text-2xl font-bold mt-1">
                      ₹{metrics.avgOrder.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Per transaction
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">
                    Recent Orders by {selectedEmployee.fullName}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {metrics.recentOrders.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No orders recorded for this cashier yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {metrics.recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex justify-between items-center border-b pb-2 last:border-b-0 text-sm"
                        >
                          <div>
                            <p className="font-medium">Order #{order.id}</p>
                            <p className="text-xs text-muted-foreground">
                              {order.paymentType} • {order.status || "COMPLETED"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">
                              ₹{(Number(order.totalAmount) || 0).toFixed(2)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleString()
                                : ""}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : metrics?.type === "manager" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                  <CardContent className="p-4 text-center">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Inventory SKUs
                    </h3>
                    <p className="text-2xl font-bold mt-1">
                      {metrics.inventoryItems}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Tracked products
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Total Stock Units
                    </h3>
                    <p className="text-2xl font-bold mt-1">
                      {metrics.totalUnits}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Low stock: {metrics.lowStockCount}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Branch Orders
                    </h3>
                    <p className="text-2xl font-bold mt-1">
                      {metrics.branchOrdersCount}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Total recorded
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">
                    Recent Branch Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {metrics.recentOrders.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No orders recorded for this branch yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {metrics.recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex justify-between items-center border-b pb-2 last:border-b-0 text-sm"
                        >
                          <div>
                            <p className="font-medium">Order #{order.id}</p>
                            <p className="text-xs text-muted-foreground">
                              Cashier: {order.cashier?.fullName || "Staff"} •{" "}
                              {order.paymentType}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">
                              ₹{(Number(order.totalAmount) || 0).toFixed(2)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleString()
                                : ""}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <Button onClick={() => setIsPerformanceDialogOpen(false)}>
            Close
          </Button>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={!metrics || Boolean(metrics?.error)}
          >
            Export Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
