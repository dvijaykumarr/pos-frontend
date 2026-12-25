import React, { useCallback, useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Barcode, Loader2, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import ProductCard from "./ProductCard";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  getProductsByStore,
  searchProducts,
} from "../../../Redux Toolkit/features/product/productThunks";
import { getBranchById } from "../../../Redux Toolkit/features/branch/branchThunks";
import { getInventoryByBranch } from "../../../Redux Toolkit/features/inventory/inventoryThunks";
import { clearSearchResults } from '@/Redux Toolkit/features/product/productSlice';
import { addToCart, selectCartItems } from "../../../Redux Toolkit/features/cart/cartSlice";
import { getToken } from "@/utils/authStorage";

const ProductSection = ({searchInputRef}) => {
  const dispatch = useDispatch();
  const { branch } = useSelector((state) => state.branch);
  const { userProfile } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const [scanMode, setScanMode] = useState(false);
  const {
    products,
    searchResults,
    loading,
    error: productsError
  } = useSelector((state) => state.product);
  const inventories = useSelector((state) => state.inventory.inventories);
  const cartItems = useSelector(selectCartItems);

  const { toast } = useToast();

   

  const getDisplayProducts = () => {
    if (searchTerm.trim() && searchResults.length > 0) {
      return searchResults;
    }
    return products || [];
  };

  // Fetch products when component mounts or when branch changes
  useEffect(() => {
    const fetchProducts = async () => {
      console.log("Fetching products...", { branch, userProfile });

      const token = getToken();
      // Wait for branch to be loaded
      if (branch?.storeId && token) {
        try {
          await dispatch(
            getProductsByStore(branch.storeId)
          ).unwrap();
          if (branch?.id) {
            dispatch(getInventoryByBranch(branch.id));
          }
        } catch (error) {
          console.error("Failed to fetch products:", error);
          toast({
            title: "Error",
            description: error || "Failed to fetch products",
            variant: "destructive",
          });
        }
      } else if (
        userProfile?.branchId &&
        token &&
        !branch
      ) {
        // If branch is not loaded but we have branchId in userProfile, fetch branch first
        try {
          await dispatch(
            getBranchById({
              id: userProfile.branchId,
              jwt: token,
            })
          ).unwrap();
        } catch (error) {
          console.error("Failed to fetch branch:", error);
          toast({
            title: "Error",
            description: "Failed to load branch information",
            variant: "destructive",
          });
        }
      }
    };

    fetchProducts();
  }, [dispatch, branch, userProfile, toast]);

  // Debounced search function
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId;
      return (query) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          const token = getToken();
          if (query.trim() && branch?.storeId && token) {
            dispatch(
              searchProducts({
                query: query.trim(),
                storeId: branch.storeId,
              })
            )
              .unwrap()
              .catch((error) => {
                console.error("Search failed:", error);
                toast({
                  title: "Search Error",
                  description: error || "Failed to search products",
                  variant: "destructive",
                });
              });
          }
        }, 500); // 300ms debounce
      };
    })(),
    [dispatch, branch, toast]
  );

  // Handle search term changes
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    if (e.target.value.trim()) {
      debouncedSearch(e.target.value);
    } else {
      // Clear search results when search term is empty
      dispatch(clearSearchResults());
    }
  };

  // Add matched product by exact SKU or barcode Enter key
  const handleSearchKeyDown = (e) => {
    if (e.key !== "Enter") return;
    const code = searchTerm.trim().toLowerCase();
    if (!code) return;

    const pool = [...(products || []), ...(searchResults || [])];
    const match =
      pool.find((p) => String(p.sku || "").toLowerCase() === code) ||
      (scanMode && getDisplayProducts().length === 1 ? getDisplayProducts()[0] : null);

    if (!match) {
      if (scanMode) {
        toast({
          title: "Barcode Not Found",
          description: `No product matches SKU "${searchTerm.trim()}"`,
          variant: "destructive",
          duration: 3000,
        });
      }
      return;
    }

    e.preventDefault();
    const inv = (inventories || []).find((i) => i.productId === match.id);
    const inCartQty = cartItems.find((item) => item.id === match.id)?.quantity || 0;
    if (inv !== undefined && inCartQty >= Number(inv.quantity ?? 0)) {
      toast({
        title: "Stock Limit Reached",
        description: `Only ${inv.quantity} units of ${match.name} available in branch stock`,
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    dispatch(addToCart(match));
    toast({
      title: "Added via Scan",
      description: `${match.name} added to cart`,
      duration: 2500,
    });
    setSearchTerm("");
    dispatch(clearSearchResults());
  };

    // Show error toast if products fail to load
    useEffect(() => {
      if (productsError) {
        toast({
          title: 'Error',
          description: productsError,
          variant: 'destructive',
        });
      }
    }, [productsError, toast]);

  return (
    <div className="w-2/5 flex flex-col bg-card border-r">
      {/* Search Section */}
      <div className="p-4 border-b bg-muted">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="text"
            placeholder={
              scanMode
                ? "Scan barcode / enter exact SKU and press Enter"
                : "Search products or scan barcode (F1)"
            }
            className="pl-10 pr-4 py-3 text-lg"
            value={searchTerm}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            disabled={loading}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm text-muted-foreground">
            {loading
              ? "Loading products..."
              : searchTerm.trim()
              ? `Search results: ${getDisplayProducts().length} products found`
              : `${getDisplayProducts().length} products found`}
          </span>
          <div className="flex gap-2">
            {searchTerm.trim() && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => {
                  setSearchTerm("");
                  dispatch(clearSearchResults());
                }}
                disabled={loading}
              >
                <X className="w-4 h-4 mr-1" />
                Clear
              </Button>
            )}
            <Button
              variant={scanMode ? "default" : "outline"}
              size="sm"
              className="text-xs"
              disabled={loading}
              onClick={() => {
                const next = !scanMode;
                setScanMode(next);
                searchInputRef.current?.focus();
              }}
            >
              <Barcode className="w-4 h-4 mr-1" />
              {scanMode ? "Scanning..." : "Scan"}
            </Button>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              <p className="text-muted-foreground">Loading products...</p>
            </div>
          </div>
        ) : getDisplayProducts().length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                {searchTerm
                  ? "No products found matching your search"
                  : "No products available"}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3">
            {getDisplayProducts().map((product) => (
              <ProductCard
                key={product.id}
                product={product}
               
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductSection;
