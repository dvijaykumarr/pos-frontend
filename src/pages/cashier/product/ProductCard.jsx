import React from "react";
import { Card, CardContent } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { useDispatch, useSelector } from "react-redux";
import { useToast } from "../../../components/ui/use-toast";
import {
  addToCart,
  selectCartItems,
} from "../../../Redux Toolkit/features/cart/cartSlice";

const ProductCard = ({ product }) => {
    const dispatch = useDispatch();
    const { toast } = useToast();
    const inventories = useSelector((state) => state.inventory.inventories);
    const cartItems = useSelector(selectCartItems);

    const inventoryRecord = (inventories || []).find(
      (inv) => inv.productId === product.id
    );
    const hasTrackedStock = inventoryRecord !== undefined;
    const availableStock = hasTrackedStock
      ? Number(inventoryRecord.quantity ?? 0)
      : null;
    const inCartQty =
      cartItems.find((item) => item.id === product.id)?.quantity || 0;
    const isOutOfStock = hasTrackedStock && availableStock <= 0;

     const handleAddToCart = (product) => {
      if (hasTrackedStock && inCartQty >= availableStock) {
        toast({
          title: isOutOfStock ? "Out of Stock" : "Stock Limit Reached",
          description: isOutOfStock
            ? `${product.name} is currently out of stock`
            : `Only ${availableStock} units of ${product.name} available in branch stock`,
          variant: "destructive",
          duration: 3000,
        });
        return;
      }

      dispatch(addToCart(product));
      toast({
        title: "Added to cart",
        description: `${product.name} added to cart`,
        duration: 3000,
      });
    };
  return (
    <Card
      key={product.id}
      className={`transition-all duration-200 border-2 ${
        isOutOfStock
          ? "opacity-60 cursor-not-allowed border-muted"
          : "cursor-pointer hover:shadow-md hover:border-green-800"
      }`}
      onClick={() => handleAddToCart(product)}
    >
      <CardContent className="">
        <div className="aspect-square bg-muted rounded-md mb-2 flex items-center justify-center relative">
         
            <img className="h-30 w-30 object-cover " src={product.image} alt="" />
            {hasTrackedStock && (
              <Badge
                variant={
                  isOutOfStock
                    ? "destructive"
                    : availableStock <= 5
                    ? "secondary"
                    : "outline"
                }
                className="absolute top-2 right-2 text-[10px] bg-background/90"
              >
                {isOutOfStock ? "Out of Stock" : `Stock: ${availableStock}`}
              </Badge>
            )}
         
        </div>
        <h3 className="font-medium text-sm truncate">{product.name}</h3>
        <p className="text-xs text-muted-foreground m">{product.sku}</p>
        <div className="flex items-center justify-between">
          <span className="font-bold text-green-600">
            ₹{product.sellingPrice || product.price}
          </span>
          <Badge variant="secondary" className="text-xs">
            {typeof product.category === "object"
              ? product.category?.name || "General"
              : product.category || "General"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
