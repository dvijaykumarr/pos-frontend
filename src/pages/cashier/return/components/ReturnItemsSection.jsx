import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useSelector } from "react-redux";
import { createRefund } from "../../../../Redux Toolkit/features/refund/refundThunks";
import { getInventoryByBranch } from "../../../../Redux Toolkit/features/inventory/inventoryThunks";
import { useDispatch } from "react-redux";
import { useState } from "react";

const returnReasons = [
  "Damaged product",
  "Wrong product",
  "Customer changed mind",
  "Product quality issue",
  "Pricing error",
  "Other",
];

const ReturnItemsSection = ({
  selectedOrder,
  setShowReceiptDialog,
  onRefundCreated,
}) => {
  const { toast } = useToast();
  const { userProfile } = useSelector((state) => state.user);
  const { branch } = useSelector((state) => state.branch);
  const dispatch = useDispatch();

  const [returnReason, setReturnReason] = useState("");
  const [otherReason, setOtherReason] = useState("");
  const [refundMethod, setRefundMethod] = useState("");
  const [processing, setProcessing] = useState(false);

  const isAlreadyRefunded = selectedOrder?.status === "REFUNDED";

  const processRefund = async () => {
    if (processing) return;

    if (isAlreadyRefunded) {
      toast({
        title: "Already Refunded",
        description: `Order #${selectedOrder.id} has already been refunded.`,
        variant: "destructive",
      });
      return;
    }

    const reasonText =
      returnReason === "Other" ? otherReason.trim() : returnReason.trim();
    if (!reasonText) {
      toast({
        title: "Return Reason Required",
        description: "Please select or specify a return reason.",
        variant: "destructive",
      });
      return;
    }

    const resolvedPaymentType = (
      refundMethod === "original" ? selectedOrder.paymentType : refundMethod
    )?.toUpperCase();

    if (!resolvedPaymentType) {
      toast({
        title: "Refund Method Required",
        description: "Please select a refund method before processing.",
        variant: "destructive",
      });
      return;
    }

    // Prepare refundDTO for API
    const refundDTO = {
      orderId: selectedOrder.id,
      branchId: branch?.id ?? userProfile?.branchId,
      cashierId: userProfile?.id,
      amount: selectedOrder.totalAmount,
      reason: reasonText,
      paymentType: resolvedPaymentType,
    };
    setProcessing(true);
    try {
      const refundRes = await dispatch(createRefund(refundDTO)).unwrap();
      if (refundDTO.branchId) {
        dispatch(getInventoryByBranch(refundDTO.branchId));
      }
      if (onRefundCreated) {
        onRefundCreated(refundRes);
      }
      setShowReceiptDialog(true);
      toast({
        title: "Refund Processed",
        description: `Refund of ₹${selectedOrder.totalAmount} processed via ${refundDTO.paymentType}`,
      });
    } catch (error) {
      toast({
        title: "Refund Failed",
        description: error || "Failed to process refund. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="w-1/2 p-4 flex flex-col">
      <Card className="mt-4">
        <CardContent className="p-4">
          <div className="space-y-4">
            <div>
              <Label htmlFor="return-reason" className="mb-2 block">
                Return Reason
              </Label>
              <Select
                value={returnReason}
                onValueChange={(value) => setReturnReason(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a reason..." />
                </SelectTrigger>
                <SelectContent>
                  {returnReasons.map((reason) => (
                    <SelectItem key={reason} value={reason}>
                      {reason}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {returnReason === "Other" && (
              <div>
                <Label htmlFor="other-reason" className="mb-2 block">
                  Specify Reason
                </Label>
                <Textarea
                  id="other-reason"
                  placeholder="Please specify the return reason"
                  value={otherReason}
                  onChange={(e) => setOtherReason(e.target.value)}
                />
              </div>
            )}
            <div>
              <Label htmlFor="refund-method" className="mb-2 block">
                Refund Method
              </Label>
              <Select value={refundMethod} onValueChange={setRefundMethod}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select refund method..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="original">
                    Original Payment Method ({selectedOrder.paymentType})
                  </SelectItem>
                  {selectedOrder.paymentType !== "CASH" && (
                    <SelectItem value="CASH">Cash</SelectItem>
                  )}
                  {selectedOrder.paymentType !== "CARD" && (
                    <SelectItem value="CARD">Card</SelectItem>
                  )}
                  {selectedOrder.paymentType !== "UPI" && (
                    <SelectItem value="UPI">UPI</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="pt-4 border-t">
              <div className="flex justify-between text-lg font-semibold">
                <span>Total Refund Amount:</span>
                <span>₹{selectedOrder.totalAmount}</span>
              </div>
            </div>
            {isAlreadyRefunded && (
              <p className="text-sm text-amber-600 font-medium">
                This order has already been refunded.
              </p>
            )}
            <Button
              className="w-full"
              onClick={processRefund}
              disabled={processing || isAlreadyRefunded}
            >
              {processing ? "Processing Refund..." : "Process Refund"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReturnItemsSection;
