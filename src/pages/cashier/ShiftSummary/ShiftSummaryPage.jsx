import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useToast } from '@/components/ui/use-toast';
import {
  ShiftInformationCard,
  SalesSummaryCard,
  PaymentSummaryCard,
  TopSellingItemsCard,
  RecentOrdersCard,
  RefundsCard,
  ShiftHeader,
  LogoutConfirmDialog,
  PrintDialog
} from './components';
import { getCurrentShiftProgress, endShift } from '../../../Redux Toolkit/features/shiftReport/shiftReportThunks';
import { logout } from '../../../Redux Toolkit/features/user/userThunks';
import { useNavigate } from 'react-router';

const ShiftSummaryPage = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [showLogoutConfirmDialog, setShowLogoutConfirmDialog] = useState(false);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const navigate=useNavigate()

  const { currentShift, loading, error } = useSelector((state) => state.shiftReport);

  useEffect(() => {
    dispatch(getCurrentShiftProgress());
  }, [dispatch]);

  const handlePrintSummary = () => {
    setShowPrintDialog(false);
    if (!currentShift) {
      toast({
        title: 'Nothing to Print',
        description: 'No active shift data available',
        variant: 'destructive',
      });
      return;
    }

    const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const paymentsRows = (currentShift.paymentSummaries || [])
      .map(
        (p) =>
          `<tr><td>${esc(p.type)}</td><td style="text-align:center">${Number(p.transactionCount ?? 0)}</td><td style="text-align:right">₹${Number(p.totalAmount ?? 0).toFixed(2)}</td></tr>`
      )
      .join('');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Shift Summary #${esc(currentShift.id || '')}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #111827; max-width: 720px; margin: auto; }
        h1 { font-size: 20px; margin: 0 0 4px; }
        .muted { color: #6b7280; font-size: 13px; margin-bottom: 16px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 20px; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
        th, td { border-bottom: 1px solid #e5e7eb; padding: 8px 6px; text-align: left; }
        th { background: #f9fafb; }
      </style></head><body>
      <h1>Shift Summary Report</h1>
      <div class="muted">${esc(currentShift.branch?.name || 'Branch')} — Cashier: ${esc(currentShift.cashier?.fullName || 'Cashier')}</div>
      <div class="grid">
        <div><strong>Shift Start:</strong> ${esc(currentShift.shiftStart || '-')}</div>
        <div><strong>Shift End:</strong> ${esc(currentShift.shiftEnd || 'Ongoing')}</div>
        <div><strong>Total Orders:</strong> ${Number(currentShift.totalOrders ?? 0)}</div>
        <div><strong>Total Sales:</strong> ₹${Number(currentShift.totalSales ?? 0).toFixed(2)}</div>
        <div><strong>Total Refunds:</strong> ₹${Number(currentShift.totalRefunds ?? 0).toFixed(2)}</div>
        <div><strong>Net Sales:</strong> ₹${Number(currentShift.netSales ?? 0).toFixed(2)}</div>
      </div>
      <h3>Payment Breakdown</h3>
      <table><thead><tr><th>Method</th><th style="text-align:center">Count</th><th style="text-align:right">Amount</th></tr></thead>
      <tbody>${paymentsRows || '<tr><td colspan="3">No payments recorded</td></tr>'}</tbody></table>
      </body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => iframe.remove(), 1000);
    }, 250);
  };

  const handleEndShift = async () => {
    setShowLogoutConfirmDialog(false);
    try {
      await dispatch(endShift()).unwrap();
    } catch (err) {
      toast({
        title: "End Shift Notice",
        description: err || "Could not finalize remote shift report, logging out locally.",
        variant: "destructive",
      });
    }
    dispatch(logout());
    navigate("/");
    toast({
      title: "Shift Ended",
      description: "You have been logged out successfully",
    });
  };

  return (
    <div className="h-full flex flex-col">
      <ShiftHeader 
        onPrintClick={() => setShowPrintDialog(true)}
        onEndShiftClick={() => setShowLogoutConfirmDialog(true)}
      />
      <div className="flex-1 overflow-auto p-4">
        {loading ? (
          <div className="flex justify-center items-center h-full text-lg">Loading shift summary...</div>
        ) : error ? (
          <div className="flex justify-center items-center h-full text-destructive">{error}</div>
        ) : currentShift ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <ShiftInformationCard shiftData={currentShift} />
              <SalesSummaryCard shiftData={currentShift} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <PaymentSummaryCard shiftData={currentShift} />
              <TopSellingItemsCard shiftData={currentShift} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <RecentOrdersCard shiftData={currentShift} />
              <RefundsCard shiftData={currentShift} />
            </div>
          </>
        ) : (
          <div className="flex justify-center items-center h-full text-muted-foreground">No shift data available.</div>
        )}
      </div>
      <LogoutConfirmDialog 
        isOpen={showLogoutConfirmDialog}
        onClose={() => setShowLogoutConfirmDialog(false)}
        onConfirm={handleEndShift}
      />
      <PrintDialog 
        isOpen={showPrintDialog}
        onClose={() => setShowPrintDialog(false)}
        onConfirm={handlePrintSummary}
      />
    </div>
  );
};

export default ShiftSummaryPage;