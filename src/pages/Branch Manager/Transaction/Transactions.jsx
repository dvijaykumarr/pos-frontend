import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Download,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Printer,
} from "lucide-react";
import TransactionTable from "./TransactionTable";
import { useSelector, useDispatch } from "react-redux";
import { getOrdersByBranch } from "../../../Redux Toolkit/features/order/orderThunks";
import { useToast } from "@/components/ui/use-toast";
import { handlePrintOrderInvoice } from "../../cashier/order/pdf/pdfUtils";
import { formatDateTime } from "../../../utils/formateDate";

export default function Transactions() {
  const { orders } = useSelector((state) => state.order);
  const { branch } = useSelector((state) => state.branch);
  const { store } = useSelector((state) => state.store);
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  useEffect(() => {
    if (branch?.id) {
      dispatch(getOrdersByBranch({ branchId: branch.id }));
    }
  }, [branch, dispatch]);

  const completedSales = (orders || []).filter(
    (t) => t.status !== "REFUNDED" && t.status !== "CANCELLED"
  );
  const refundedOrders = (orders || []).filter(
    (t) => t.status === "REFUNDED"
  );

  const totalIncome = completedSales.reduce(
    (sum, t) => sum + Number(t.totalAmount || 0),
    0
  );
  const totalRefunded = refundedOrders.reduce(
    (sum, t) => sum + Number(t.totalAmount || 0),
    0
  );
  const netAmount = totalIncome;

  const handleViewTransaction = (transaction) => {
    setSelectedTransaction(transaction);
    setIsViewDialogOpen(true);
  };

  const handleExportCsv = () => {
    if (!orders || orders.length === 0) {
      toast({
        title: "No Transactions",
        description: "There are no transactions to export.",
        variant: "destructive",
      });
      return;
    }

    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Order ID",
      "Date",
      "Cashier",
      "Customer",
      "Payment Method",
      "Subtotal",
      "Discount",
      "Tax",
      "Total Amount",
      "Status",
    ];
    const rows = orders.map((o) => [
      `#ORD-${o.id}`,
      o.createdAt || "",
      o.cashier?.fullName || (o.cashierId ? `#${o.cashierId}` : "N/A"),
      o.customer?.fullName || "Walk-in Customer",
      o.paymentType || "N/A",
      Number(o.subtotal ?? 0).toFixed(2),
      Number(o.discountAmount ?? 0).toFixed(2),
      Number(o.taxAmount ?? 0).toFixed(2),
      Number(o.totalAmount ?? 0).toFixed(2),
      o.status || "COMPLETED",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `branch-${branch?.id || "all"}-transactions.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Exported",
      description: `${orders.length} transactions exported to CSV.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={handleExportCsv}
        >
          <Download className="mr-2 h-4 w-4" /> Export Transactions
        </Button>
      </div>

      {/* Transaction Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Sales
                </p>
                <h3 className="text-2xl font-bold mt-1">
                  ₹{totalIncome.toFixed(2)}
                </h3>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <ArrowUpRight className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Refunded Orders
                </p>
                <h3 className="text-2xl font-bold mt-1">
                  ₹{totalRefunded.toFixed(2)}
                </h3>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <ArrowDownLeft className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Net Revenue</p>
                <h3 className="text-2xl font-bold mt-1">
                  ₹{netAmount.toFixed(2)}
                </h3>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <TransactionTable
        filteredTransactions={orders}
        handleViewTransaction={handleViewTransaction}
      />

      {/* View Transaction Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Transaction Details - #ORD-{selectedTransaction?.id}
            </DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Cashier</p>
                  <p>
                    {selectedTransaction.cashier?.fullName ||
                      (selectedTransaction.cashierId
                        ? `#${selectedTransaction.cashierId}`
                        : "N/A")}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Date & Time
                  </p>
                  <p>{formatDateTime(selectedTransaction.createdAt)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <p>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {selectedTransaction.status || "COMPLETED"}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Payment Method
                  </p>
                  <p>{selectedTransaction.paymentType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Customer</p>
                  <p>{selectedTransaction.customer?.fullName || "Walk-in Customer"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Amount</p>
                  <p className="font-bold text-green-600">
                    ₹{Number(selectedTransaction.totalAmount ?? 0).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t space-y-1 text-sm">
                <h4 className="font-medium mb-2">Order Breakdown</h4>
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span>₹{Number(selectedTransaction.subtotal ?? selectedTransaction.totalAmount ?? 0).toFixed(2)}</span>
                </div>
                {Number(selectedTransaction.discountAmount || 0) > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount:</span>
                    <span>-₹{Number(selectedTransaction.discountAmount).toFixed(2)}</span>
                  </div>
                )}
                {selectedTransaction.taxAmount != null && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax ({selectedTransaction.taxRate ?? 18}%):</span>
                    <span>₹{Number(selectedTransaction.taxAmount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Items:</span>
                  <span>{selectedTransaction.items?.length || 0}</span>
                </div>
                {selectedTransaction.note && (
                  <p className="text-xs text-gray-500 pt-1">Note: {selectedTransaction.note}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() =>
                    handlePrintOrderInvoice(selectedTransaction, { branch, store, toast })
                  }
                >
                  <Printer className="h-4 w-4 mr-1" /> Print Receipt
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
