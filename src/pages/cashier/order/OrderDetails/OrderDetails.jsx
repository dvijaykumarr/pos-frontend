
import OrderInformation from "./OrderInformation";
import CustomerInformation from "./CustomerInformation";
import OrderItemTable from "../../../common/Order/OrderItemTable";
import { Card, CardContent } from "../../../../components/ui/card";

const OrderDetails = ({ selectedOrder }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <OrderInformation selectedOrder={selectedOrder} />
        <CustomerInformation selectedOrder={selectedOrder} />
      </div>

      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Order Items</h3>
          <div className="overflow-x-auto">
            <OrderItemTable selectedOrder={selectedOrder} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OrderDetails;
