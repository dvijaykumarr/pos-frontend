import React from "react";
import { useSelector } from "react-redux";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";

const RefundSpikeTable = () => {
  const { storeAlerts } = useSelector((state) => state.storeAnalytics);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Cashier Name</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead className="text-right">Reason</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!storeAlerts?.refundSpikeAlerts?.length ? (
          <TableRow>
            <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
              No high-value refund spikes detected.
            </TableCell>
          </TableRow>
        ) : (
          storeAlerts.refundSpikeAlerts.map((branch) => (
            <TableRow key={branch.id}>
              <TableCell>{branch.id}</TableCell>
              <TableCell>
                <div className="font-medium">{branch.cashierName}</div>
              </TableCell>
              <TableCell>
                <span>₹{Number(branch.amount ?? 0).toFixed(2)}</span>
              </TableCell>
              <TableCell className="text-right ">
                <p className="">{branch.reason}</p>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
};

export default RefundSpikeTable;
