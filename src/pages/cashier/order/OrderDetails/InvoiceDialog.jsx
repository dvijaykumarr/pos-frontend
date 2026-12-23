import React from "react";
import { handleDownloadOrderPDF, handlePrintOrderInvoice } from "../pdf/pdfUtils";
import { useToast } from "../../../../components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { PrinterIcon } from "lucide-react";
import { useSelector } from "react-redux";
import OrderDetails from "./OrderDetails";
import { useDispatch } from "react-redux";
import { resetOrder } from "../../../../Redux Toolkit/features/cart/cartSlice";

const InvoiceDialog = ({ showInvoiceDialog, setShowInvoiceDialog }) => {
  let { selectedOrder } = useSelector((state) => state.order);
  const { branch } = useSelector((state) => state.branch);
  const { store } = useSelector((state) => state.store);
  
  const { toast } = useToast();
  const dispatch = useDispatch();
  const handlePrintInvoice = () => {
    handlePrintOrderInvoice(selectedOrder, { branch, store, toast });
  };
  const handleDownloadPDF = async () => {
    await handleDownloadOrderPDF(selectedOrder, toast);
  };

  const finishOrder = () => {
    setShowInvoiceDialog(false);
    // Reset the order
    dispatch(resetOrder());

    toast({
      title: "Order Completed",
      description: "Receipt printed and order saved successfully",
    });
  };

  const handleOpenChange = (open) => {
    setShowInvoiceDialog(open);
    if (!open) {
      dispatch(resetOrder());
    }
  };

  return (
    <Dialog open={showInvoiceDialog} onOpenChange={handleOpenChange}>
      {selectedOrder && (
        <DialogContent className="w-[95vw] sm:max-w-3xl max-h-[88vh] flex flex-col p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 py-4 border-b shrink-0 pr-12">
            <DialogTitle>Order Details - Invoice #{selectedOrder.id}</DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            <OrderDetails selectedOrder={selectedOrder} />
          </div>

          <DialogFooter className="px-6 py-4 border-t bg-muted/30 shrink-0 flex flex-wrap items-center justify-end gap-2">
            <Button variant="outline" onClick={handleDownloadPDF}>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button
              variant="outline"
              onClick={() => handlePrintInvoice(selectedOrder)}
            >
              <PrinterIcon className="h-4 w-4 mr-2" />
              Print Invoice
            </Button>

            <Button onClick={finishOrder}>Start New Order</Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default InvoiceDialog;
