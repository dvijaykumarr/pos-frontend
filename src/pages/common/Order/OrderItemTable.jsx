import { Card, CardContent } from "../../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";

const OrderItemTable = ({ selectedOrder }) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Image</TableHead>
          <TableHead>Item</TableHead>
          <TableHead className="text-center">Quantity</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {selectedOrder.items?.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="">
              <div className=" w-10 h-10">
                {item.product?.image ? (
                  <img
                    src={item.product.image}
                    alt={item.productName || item.product?.name || "Product"}
                    className="w-10 h-10 object-cover rounded-md "
                  />
                ) : null}
                {(!item.product?.image || item.product?.image === "") && (
                  <div className="w-10 h-10 bg-gray-100 rounded-md border flex items-center justify-center">
                    <span className="text-xs text-gray-500 font-medium">
                      {item.productName
                        ? item.productName.charAt(0).toUpperCase()
                        : item.product?.name
                        ? item.product.name.charAt(0).toUpperCase()
                        : "P"}
                    </span>
                  </div>
                )}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-col">
                <span className="font-medium">
                  {item.product?.name
                    ? item.product.name.length > 28
                      ? `${item.product.name.slice(0, 28)}...`
                      : item.product.name
                    : "Product"}
                </span>
                {item.product?.sku && (
                  <span className="text-xs text-muted-foreground">
                    SKU: {item.product.sku}
                  </span>
                )}
              </div>
            </TableCell>
            <TableCell className="text-center">{item.quantity}</TableCell>
            <TableCell className="text-right">
              ₹
              {Number(
                item.product?.sellingPrice ??
                  (item.quantity > 0 && item.price != null
                    ? Number(item.price) / Number(item.quantity)
                    : 0)
              ).toFixed(2)}
            </TableCell>
            <TableCell className="text-right">
              ₹
              {Number(
                item.price ??
                  Number(item.product?.sellingPrice || 0) * Number(item.quantity || 0)
              ).toFixed(2)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default OrderItemTable;
