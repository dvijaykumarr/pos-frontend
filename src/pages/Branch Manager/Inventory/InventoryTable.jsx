import React from "react";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

const LOW_STOCK_THRESHOLD = 5;

const InventoryTable = ({ rows, onEdit }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-[120px]">SKU</TableHead>
        <TableHead>Product Name</TableHead>
        <TableHead>Quantity</TableHead>
        <TableHead>Category</TableHead>
        <TableHead>Action</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {rows.length > 0 ? (
        rows.map((row) => {
          const qty = Number(row.quantity ?? 0);
          const isLowStock = qty <= LOW_STOCK_THRESHOLD;
          return (
            <TableRow
              key={row?.id}
              className={
                isLowStock
                  ? "bg-[#7A0C1E]/10 hover:bg-[#7A0C1E]/15 border-l-4 border-l-[#7A0C1E]"
                  : "bg-[#1F7A4D]/[0.04] hover:bg-[#1F7A4D]/10 border-l-4 border-l-[#1F7A4D]"
              }
            >
              <TableCell className="font-medium">{row.sku}</TableCell>
              <TableCell className={isLowStock ? "font-semibold text-[#7A0C1E]" : ""}>
                {row.name?.length > 70 ? `${row.name.slice(0, 70)}...` : row.name}
              </TableCell>
              <TableCell>
                <span
                  className={
                    isLowStock
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[#7A0C1E] px-2.5 py-0.5 text-xs font-semibold text-white"
                      : "inline-flex items-center gap-1.5 rounded-full bg-[#1F7A4D]/15 border border-[#1F7A4D]/30 px-2.5 py-0.5 text-xs font-semibold text-[#1F7A4D]"
                  }
                >
                  {qty} · {qty <= 0 ? "Out of Stock" : isLowStock ? "Low Stock" : "In Stock"}
                </span>
              </TableCell>
              <TableCell>
                {typeof row.category === "object"
                  ? row.category?.name || "-"
                  : row.category || "-"}
              </TableCell>
              <TableCell>
                <Button size="sm" variant="outline" onClick={() => onEdit(row)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          );
        })
      ) : (
        <TableRow>
          <TableCell colSpan={5} className="text-center py-4 text-gray-500">
            No inventory found matching your criteria
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  </Table>
);

export default InventoryTable; 