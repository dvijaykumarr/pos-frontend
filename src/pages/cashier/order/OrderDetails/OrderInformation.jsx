import React from 'react';
import { Card, CardContent } from '../../../../components/ui/card';
import { formatDate, getPaymentModeLabel } from '../data';

const OrderInformation = ({ selectedOrder }) => {
  const hasBreakdown =
    selectedOrder?.subtotal != null ||
    selectedOrder?.taxAmount != null ||
    selectedOrder?.discountAmount != null;

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="font-semibold mb-3">Order Information</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground shrink-0">Date:</span>
            <span className="text-right">{formatDate(selectedOrder.createdAt)}</span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground shrink-0">Payment Method:</span>
            <span className="text-right">{getPaymentModeLabel(selectedOrder.paymentType)}</span>
          </div>

          {hasBreakdown && selectedOrder.subtotal != null && (
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground shrink-0">Subtotal:</span>
              <span className="text-right">₹{Number(selectedOrder.subtotal).toFixed(2)}</span>
            </div>
          )}

          {Number(selectedOrder?.discountAmount || 0) > 0 && (
            <div className="flex justify-between gap-3 text-emerald-600">
              <span className="shrink-0">
                Discount
                {selectedOrder.discountType === "PERCENTAGE" && selectedOrder.discountValue
                  ? ` (${selectedOrder.discountValue}%)`
                  : ""}
                :
              </span>
              <span className="text-right">
                -₹{Number(selectedOrder.discountAmount).toFixed(2)}
              </span>
            </div>
          )}

          {selectedOrder?.taxAmount != null && (
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground shrink-0">
                Tax ({selectedOrder.taxRate ?? 18}% GST):
              </span>
              <span className="text-right">₹{Number(selectedOrder.taxAmount).toFixed(2)}</span>
            </div>
          )}

          <div className="flex justify-between gap-3 pt-1 border-t">
            <span className="text-muted-foreground shrink-0 font-medium">Total Amount:</span>
            <span className="font-semibold text-right">
              ₹{Number(selectedOrder.totalAmount ?? 0).toFixed(2)}
            </span>
          </div>

          {selectedOrder?.note && (
            <div className="flex justify-between gap-3 pt-1 border-t text-xs">
              <span className="text-muted-foreground shrink-0">Note:</span>
              <span className="text-right break-words max-w-[220px]">{selectedOrder.note}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderInformation;
