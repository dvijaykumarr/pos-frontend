import React from "react";
import { useSelector } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PrinterIcon, CheckCircle } from "lucide-react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { formatDate, getPaymentModeLabel } from "../../order/data";
import { handlePrintReturnReceipt } from "../../order/pdf/pdfUtils";

const ReturnReceiptDialog = ({
  showReceiptDialog,
  setShowReceiptDialog,
  selectedOrder,
  createdRefund,
  onComplete,
}) => {
  const { toast } = useToast();
  const { branch } = useSelector((state) => state.branch);
  const { store } = useSelector((state) => state.store);

  const branchInfo = selectedOrder?.branch || branch || {};
  const businessName = store?.brand || branchInfo.name || "POS Retail Store";
  const address = branchInfo.address || store?.contact?.address || "";
  const phone = branchInfo.phone || store?.contact?.phone || "";

  const returnNumber = createdRefund?.id
    ? `RTN-${String(createdRefund.id).padStart(5, "0")}`
    : `RTN-${selectedOrder?.id || ""}`;
  const refundAmount = Number(
    createdRefund?.amount ?? selectedOrder?.totalAmount ?? 0
  );
  const refundMethod = getPaymentModeLabel(
    createdRefund?.paymentType || selectedOrder?.paymentType
  );
  const returnReason = createdRefund?.reason || "Customer Return";

  const handlePrintAndComplete = () => {
    handlePrintReturnReceipt(selectedOrder, createdRefund, {
      branch,
      store,
      toast,
    });
    if (onComplete) {
      onComplete();
    } else {
      setShowReceiptDialog(false);
    }
  };

  const handleCompleteOnly = () => {
    if (onComplete) {
      onComplete();
    } else {
      setShowReceiptDialog(false);
    }
  };

  return (
    <Dialog open={showReceiptDialog} onOpenChange={setShowReceiptDialog}>
      <DialogContent className="w-[95vw] sm:max-w-lg max-h-[88vh] flex flex-col p-0 overflow-hidden gap-0">
        <DialogHeader className="px-6 py-4 border-b shrink-0 pr-12">
          <DialogTitle>Return Receipt</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div className="text-center border-b pb-3">
            <h3 className="font-bold text-lg">{businessName}</h3>
            {address && (
              <p className="text-xs text-muted-foreground">{address}</p>
            )}
            {phone && (
              <p className="text-xs text-muted-foreground">Tel: {phone}</p>
            )}
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Return #:</span>
              <span className="font-medium">{returnNumber}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Original Order:</span>
              <span className="font-medium">#{selectedOrder?.id}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Date:</span>
              <span>{formatDate(createdRefund?.createdAt || new Date())}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Customer:</span>
              <span className="font-medium">
                {selectedOrder?.customer?.fullName || "Walk-in Customer"}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto border rounded-md">
            <Table className="w-full text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left py-2">Item</TableHead>
                  <TableHead className="text-center py-2">Qty</TableHead>
                  <TableHead className="text-right py-2">Price</TableHead>
                  <TableHead className="text-right py-2">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(selectedOrder?.items || []).map((item) => {
                  const qty = item.returnQuantity ?? item.quantity ?? 0;
                  const unitPrice =
                    item.product?.sellingPrice ?? item.price ?? 0;
                  const name = item.product?.name || "Item";
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="py-2">
                        {name.length > 24 ? `${name.slice(0, 24)}...` : name}
                      </TableCell>
                      <TableCell className="text-center py-2">{qty}</TableCell>
                      <TableCell className="text-right py-2">
                        ₹{Number(unitPrice).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right py-2">
                        ₹{(Number(unitPrice) * Number(qty)).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-1.5 text-sm border-t pt-3">
            <div className="flex justify-between font-bold text-base">
              <span>Total Refund</span>
              <span>₹{refundAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Refund Method</span>
              <span className="font-medium">{refundMethod}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Return Reason</span>
              <span className="text-right">{returnReason}</span>
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground pt-2 border-t">
            <p className="font-medium text-foreground mb-1">
              Thank you for shopping with {businessName}!
            </p>
            <p>
              Return Policy: Items can be returned within 7 days of purchase
              with receipt.
            </p>
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t bg-muted/30 shrink-0 flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" onClick={handleCompleteOnly}>
            <CheckCircle className="h-4 w-4 mr-2" />
            Done
          </Button>
          <Button className="gap-2" onClick={handlePrintAndComplete}>
            <PrinterIcon className="h-4 w-4" />
            Print & Complete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReturnReceiptDialog;
