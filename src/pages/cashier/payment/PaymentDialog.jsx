import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useSelector } from "react-redux";
import {
  selectCartItems,
  selectDiscount,
  selectNote,
  selectPaymentMethod,
  selectSelectedCustomer,
  selectTotal,
  setCurrentOrder,
  setPaymentMethod,
} from "../../../Redux Toolkit/features/cart/cartSlice";
import { useToast } from "../../../components/ui/use-toast";
import { useDispatch } from "react-redux";
import { createOrder } from "../../../Redux Toolkit/features/order/orderThunks";
import { getInventoryByBranch } from "../../../Redux Toolkit/features/inventory/inventoryThunks";
import { paymentMethods } from "./data";

const PaymentDialog = ({
  showPaymentDialog,
  setShowPaymentDialog,
  setShowReceiptDialog,
}) => {
  const paymentMethod = useSelector(selectPaymentMethod);
  const { toast } = useToast();
  const cart = useSelector(selectCartItems);
  const branch = useSelector((state) => state.branch);
  const { userProfile } = useSelector((state) => state.user);
  const { loading } = useSelector((state) => state.order);
  const dispatch = useDispatch();

  const selectedCustomer = useSelector(selectSelectedCustomer);
  const discount = useSelector(selectDiscount);
  const total = useSelector(selectTotal);
  const note = useSelector(selectNote);

  const [cashReceived, setCashReceived] = useState("");
  const [digitalConfirmed, setDigitalConfirmed] = useState(false);
  const [paymentReference, setPaymentReference] = useState("");

  const roundedTotal = Number((total || 0).toFixed(2));
  const normalizedMethod = (paymentMethod || "CASH").toUpperCase();
  const isCash = normalizedMethod === "CASH";
  const parsedCash = parseFloat(cashReceived);
  const hasCashInput = cashReceived !== "" && !Number.isNaN(parsedCash);
  const isCashSufficient = hasCashInput && parsedCash >= roundedTotal;
  const cashDifference = hasCashInput ? parsedCash - roundedTotal : 0;
  const canComplete = isCash ? isCashSufficient : digitalConfirmed;

  const quickCashOptions = Array.from(
    new Set([
      roundedTotal,
      Math.ceil(roundedTotal / 100) * 100,
      Math.ceil(roundedTotal / 500) * 500,
      Math.ceil(roundedTotal / 1000) * 1000,
      roundedTotal % 500 === 0 ? roundedTotal + 500 : Math.ceil(roundedTotal / 1000) * 1000 + 500,
    ])
  )
    .filter((amt) => amt >= roundedTotal)
    .slice(0, 4);

  useEffect(() => {
    if (showPaymentDialog) {
      setCashReceived("");
      setDigitalConfirmed(false);
      setPaymentReference("");
    }
  }, [showPaymentDialog]);

  const processPayment = async () => {
    if (loading) return;

    if (cart.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to cart before processing payment",
        variant: "destructive",
      });
      return;
    }

    if (!selectedCustomer) {
      toast({
        title: "Customer Required",
        description: "Please select a customer before processing payment",
        variant: "destructive",
      });
      return;
    }

    if (isCash && !isCashSufficient) {
      toast({
        title: "Insufficient Cash",
        description: `Collect at least ₹${roundedTotal.toFixed(2)} before completing payment.`,
        variant: "destructive",
      });
      return;
    }

    if (!isCash && !digitalConfirmed) {
      toast({
        title: "Payment Confirmation Required",
        description: `Please confirm that the ${normalizedMethod} payment has succeeded.`,
        variant: "destructive",
      });
      return;
    }

    const branchId = branch?.branch?.id ?? branch?.id ?? userProfile?.branchId;
    if (!branchId) {
      toast({
        title: "Branch Required",
        description:
          "No branch is assigned to your cashier account. Please contact your store admin.",
        variant: "destructive",
      });
      return;
    }

    try {
      const refSuffix =
        !isCash && paymentReference.trim()
          ? ` [${normalizedMethod} Ref: ${paymentReference.trim()}]`
          : "";
      const orderData = {
        totalAmount: roundedTotal,
        branchId,
        cashierId: userProfile?.id,
        customerId: selectedCustomer.id,
        items: cart.map((item) => {
          const unitPrice = Number(item.sellingPrice ?? item.price ?? 0);
          return {
            productId: item.id,
            quantity: item.quantity,
            price: unitPrice,
            total: Number((unitPrice * item.quantity).toFixed(2)),
          };
        }),
        discountType:
          Number(discount?.value || 0) > 0
            ? discount?.type === "percentage"
              ? "PERCENTAGE"
              : "FIXED"
            : null,
        discountValue: Number(discount?.value || 0),
        paymentType: normalizedMethod,
        note: `${note || ""}${refSuffix}`.trim(),
      };

      const createdOrder = await dispatch(createOrder(orderData)).unwrap();
      dispatch(setCurrentOrder(createdOrder));
      dispatch(getInventoryByBranch(branchId));

      setShowPaymentDialog(false);
      setShowReceiptDialog(true);

      toast({
        title: "Order Created Successfully",
        description: isCash
          ? `Order #${createdOrder.id} paid. Change to return: ₹${Math.max(0, cashDifference).toFixed(2)}`
          : `Order #${createdOrder.id} paid via ${normalizedMethod}`,
      });
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : error?.message || "Failed to create order. Please try again.";
      toast({
        title: "Order Creation Failed",
        description: message,
        variant: "destructive",
      });
    }
  };

  const handlePaymentMethod = (method) => {
    dispatch(setPaymentMethod(method));
    setDigitalConfirmed(false);
  };

  return (
    <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              ₹{roundedTotal.toFixed(2)}
            </div>
            <p className="text-sm text-gray-600">Amount to be paid</p>
          </div>

          <div className="space-y-2">
            {paymentMethods.map((method) => (
              <Button
                key={method.key}
                type="button"
                variant={
                  normalizedMethod === method.key ? "default" : "outline"
                }
                className="w-full justify-start"
                onClick={() => handlePaymentMethod(method.key)}
                disabled={loading}
              >
                {method.label}
              </Button>
            ))}
          </div>

          {isCash ? (
            <div className="rounded-lg border bg-muted/40 p-4 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="cash-received">Cash Collected (₹)</Label>
                <Input
                  id="cash-received"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={`Enter cash received (min ₹${roundedTotal.toFixed(2)})`}
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {quickCashOptions.map((amt, index) => (
                  <Button
                    key={amt}
                    type="button"
                    size="sm"
                    variant={
                      hasCashInput && parsedCash === amt ? "default" : "outline"
                    }
                    onClick={() => setCashReceived(String(amt))}
                    disabled={loading}
                  >
                    {index === 0 ? `Exact (₹${amt.toFixed(2)})` : `₹${amt}`}
                  </Button>
                ))}
              </div>

              <div className="rounded-md border bg-background p-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bill Amount:</span>
                  <span className="font-medium">₹{roundedTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cash Collected:</span>
                  <span className="font-medium">
                    ₹{hasCashInput ? parsedCash.toFixed(2) : "0.00"}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-1.5 font-semibold">
                  {hasCashInput && !isCashSufficient ? (
                    <>
                      <span className="text-red-600">Short By:</span>
                      <span className="text-red-600">
                        ₹{Math.abs(cashDifference).toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-green-700 dark:text-green-400">
                        Balance to Return:
                      </span>
                      <span className="text-green-700 dark:text-green-400 text-base">
                        ₹{hasCashInput ? cashDifference.toFixed(2) : "0.00"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border bg-muted/40 p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">
                  {normalizedMethod} Payment Verification
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                    digitalConfirmed
                      ? "bg-green-100 text-green-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {digitalConfirmed ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirmed
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5" />
                      Awaiting Confirmation
                    </>
                  )}
                </span>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="payment-ref">
                  {normalizedMethod === "UPI"
                    ? "UPI Transaction / UTR ID (Optional)"
                    : "Card Approval / Last 4 Digits (Optional)"}
                </Label>
                <Input
                  id="payment-ref"
                  type="text"
                  placeholder={
                    normalizedMethod === "UPI"
                      ? "e.g., UTR4029183921"
                      : "e.g., AUTH-4821"
                  }
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="flex items-start space-x-2.5 rounded-md border bg-background p-3">
                <Checkbox
                  id="confirm-digital-payment"
                  checked={digitalConfirmed}
                  onCheckedChange={(checked) =>
                    setDigitalConfirmed(Boolean(checked))
                  }
                  disabled={loading}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="confirm-digital-payment"
                  className="text-sm leading-snug cursor-pointer font-normal"
                >
                  {normalizedMethod === "UPI"
                    ? `I confirm ₹${roundedTotal.toFixed(2)} has been received on UPI / QR.`
                    : `I confirm ₹${roundedTotal.toFixed(2)} has been approved on the Card terminal.`}
                </Label>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowPaymentDialog(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={processPayment}
            disabled={loading || !canComplete}
          >
            {loading ? "Processing..." : "Complete Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentDialog;
