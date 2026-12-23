import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PrinterIcon, RotateCcw } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

import {
  OrderDetailsSection,
  ReturnItemsSection,
  ReturnReceiptDialog,
} from "./components";
import { getOrdersByBranch } from "../../../Redux Toolkit/features/order/orderThunks";
import { getRefundsByCashier } from "../../../Redux Toolkit/features/refund/refundThunks";
import OrderTable from "./components/OrderTable";
import { formatDate, getPaymentModeLabel } from "../order/data";
import { handlePrintReturnReceipt } from "../order/pdf/pdfUtils";

const ReturnOrderPage = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [createdRefund, setCreatedRefund] = useState(null);
  const [showReceiptDialog, setShowReceiptDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("eligible");

  const dispatch = useDispatch();
  const location = useLocation();
  const { toast } = useToast();
  const { branch } = useSelector((state) => state.branch);
  const { store } = useSelector((state) => state.store);
  const { userProfile } = useSelector((state) => state.user);
  const { orders, loading } = useSelector((state) => state.order);
  const { refundsByCashier } = useSelector((state) => state.refund);

  const loadReturnData = () => {
    if (branch?.id) {
      dispatch(getOrdersByBranch({ branchId: branch.id }));
    }
    if (userProfile?.id) {
      dispatch(getRefundsByCashier(userProfile.id));
    }
  };

  useEffect(() => {
    loadReturnData();
  }, [dispatch, branch?.id, userProfile?.id]);

  useEffect(() => {
    const preselectedId = location.state?.orderId;
    if (preselectedId && orders?.length > 0 && !selectedOrder) {
      const match = orders.find(
        (o) =>
          o.id === preselectedId &&
          o.status !== "REFUNDED" &&
          o.status !== "CANCELLED"
      );
      if (match) {
        setSelectedOrder(match);
      }
    }
  }, [location.state?.orderId, orders, selectedOrder]);

  const refundByOrderId = useMemo(() => {
    const map = new Map();
    (refundsByCashier || []).forEach((r) => {
      if (r.orderId) map.set(r.orderId, r);
    });
    return map;
  }, [refundsByCashier]);

  const eligibleOrders = useMemo(
    () =>
      (orders || []).filter(
        (o) => o.status !== "REFUNDED" && o.status !== "CANCELLED"
      ),
    [orders]
  );

  const refundedOrders = useMemo(
    () =>
      (orders || [])
        .filter((o) => o.status === "REFUNDED")
        .sort((a, b) => Number(b.id) - Number(a.id)),
    [orders]
  );

  const handleSelectOrder = (order) => {
    setCreatedRefund(null);
    setSelectedOrder(order);
  };

  const handleFinishReturn = () => {
    setShowReceiptDialog(false);
    setCreatedRefund(null);
    setSelectedOrder(null);
    loadReturnData();
    setActiveTab("refunded");
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 bg-card border-b flex items-center justify-between">
        <h1 className="text-2xl font-bold">Return / Refund</h1>
      </div>

      {!selectedOrder ? (
        <div className="flex-1 flex flex-col overflow-hidden p-4">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <TabsList className="w-fit mb-2">
              <TabsTrigger value="eligible">
                Eligible Bills ({eligibleOrders.length})
              </TabsTrigger>
              <TabsTrigger value="refunded">
                Returned / Refunded Bills ({refundedOrders.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent
              value="eligible"
              className="flex-1 overflow-auto mt-0 border rounded-md bg-card"
            >
              <OrderTable handleSelectOrder={handleSelectOrder} />
            </TabsContent>

            <TabsContent
              value="refunded"
              className="flex-1 overflow-auto mt-0 border rounded-md bg-card p-4"
            >
              {loading ? (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  Loading returned bills...
                </div>
              ) : refundedOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                  <RotateCcw className="h-10 w-10 mb-2 opacity-40" />
                  <p>No returned or refunded bills yet.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Return #</TableHead>
                      <TableHead>Date / Time</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Refund Amount</TableHead>
                      <TableHead>Refund Method</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Receipt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {refundedOrders.map((order) => {
                      const refund = refundByOrderId.get(order.id);
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">
                            #{order.id}
                          </TableCell>
                          <TableCell>
                            {refund?.id
                              ? `RTN-${String(refund.id).padStart(5, "0")}`
                              : "—"}
                          </TableCell>
                          <TableCell>
                            {formatDate(refund?.createdAt || order.createdAt)}
                          </TableCell>
                          <TableCell>
                            {order.customer?.fullName || "Walk-in Customer"}
                          </TableCell>
                          <TableCell className="font-semibold text-red-600">
                            ₹
                            {Number(
                              refund?.amount ?? order.totalAmount ?? 0
                            ).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            {getPaymentModeLabel(
                              refund?.paymentType || order.paymentType
                            )}
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {refund?.reason || "Returned"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="destructive">REFUNDED</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5"
                              onClick={() =>
                                handlePrintReturnReceipt(order, refund, {
                                  branch,
                                  store,
                                  toast,
                                })
                              }
                            >
                              <PrinterIcon className="h-3.5 w-3.5" />
                              Print
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </TabsContent>
          </Tabs>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          <OrderDetailsSection
            selectedOrder={selectedOrder}
            setSelectedOrder={setSelectedOrder}
          />
          <ReturnItemsSection
            setShowReceiptDialog={setShowReceiptDialog}
            selectedOrder={selectedOrder}
            onRefundCreated={setCreatedRefund}
          />
        </div>
      )}

      {selectedOrder && (
        <ReturnReceiptDialog
          showReceiptDialog={showReceiptDialog}
          setShowReceiptDialog={setShowReceiptDialog}
          selectedOrder={selectedOrder}
          createdRefund={createdRefund}
          onComplete={handleFinishReturn}
        />
      )}
    </div>
  );
};

export default ReturnOrderPage;
