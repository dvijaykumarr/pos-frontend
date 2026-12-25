import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Upload, Plus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import {
  getInventoryByBranch,
  createInventory,
  updateInventory,
  importInventoryCsv,
} from "@/Redux Toolkit/features/inventory/inventoryThunks";
import { getProductsByStore } from "@/Redux Toolkit/features/product/productThunks";
import InventoryTable from "./InventoryTable";
import InventoryStats from "./InventoryStats";
import InventoryFilters from "./InventoryFilters";
import InventoryFormDialog from "./InventoryFormDialog";

const Inventory = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const csvInputRef = useRef(null);
  const branch = useSelector((state) => state.branch.branch);
  const inventories = useSelector((state) => state.inventory.inventories);
  const products = useSelector((state) => state.product.products);

  const [importingCsv, setImportingCsv] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editInventory, setEditInventory] = useState(null);
  const [editQuantity, setEditQuantity] = useState(1);
  const [editProductId, setEditProductId] = useState("");

  useEffect(() => {
    if (branch?.id) dispatch(getInventoryByBranch(branch?.id));
    if (branch?.storeId) dispatch(getProductsByStore(branch?.storeId));
  }, [branch, dispatch]);

  // Map inventory to table rows with product info
  const inventoryRows = inventories.map((inv) => {
    const product =
      products.find((p) => p?.id === inv.productId) || inv.product || {};
    const categoryName =
      typeof product.category === "object"
        ? product.category?.name || ""
        : product.category || "";
    return {
      id: inv?.id,
      sku: product.sku || inv.productId,
      name: product.name || "Unknown",
      quantity: inv.quantity,
      category: categoryName,
      productId: inv.productId,
    };
  });

  // Filter inventory based on search and filters
  const filteredRows = inventoryRows.filter((row) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !query ||
      String(row?.sku || "").toLowerCase().includes(query) ||
      (row?.name || "").toLowerCase().includes(query);
    const matchesCategory =
      category === "all" || !category || row.category === category;
    return matchesSearch && matchesCategory;
  });

  // Add Inventory
  const handleAddInventory = async () => {
    if (!selectedProductId || !quantity || !branch?.id) return;
    await dispatch(
      createInventory({
        branchId: branch?.id,
        productId: selectedProductId,
        quantity: Number(quantity),
      })
    );
    setIsAddDialogOpen(false);
    setSelectedProductId("");
    setQuantity(1);
    dispatch(getInventoryByBranch(branch?.id));
  };

  // Edit Inventory
  const handleOpenEditDialog = (row) => {
    setEditInventory(row);
    setEditQuantity(row.quantity);
    setEditProductId(row.productId);
    setIsEditDialogOpen(true);
  };
  const handleUpdateInventory = async () => {
    if (!editInventory?.id || !branch?.id) return;
    await dispatch(
      updateInventory({
        id: editInventory.id,
        dto: {
          branchId: branch.id,
          productId: editInventory.productId,
          quantity: Number(editQuantity),
        },
      })
    );
    setIsEditDialogOpen(false);
    setEditInventory(null);
    setEditQuantity(1);
    setEditProductId("");
    dispatch(getInventoryByBranch(branch.id));
  };

  const handleCsvFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !branch?.id) return;

    try {
      setImportingCsv(true);
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      if (lines.length === 0) {
        toast({
          title: "Empty CSV",
          description: "The selected CSV file contains no rows.",
          variant: "destructive",
        });
        return;
      }

      const firstCols = lines[0].split(",").map((c) => c.trim().toLowerCase());
      const hasHeader =
        firstCols.includes("sku") ||
        firstCols.includes("productid") ||
        firstCols.includes("product_id") ||
        firstCols.includes("quantity");

      const skuCol = hasHeader ? firstCols.indexOf("sku") : 0;
      const pidCol = hasHeader
        ? firstCols.findIndex((c) => c === "productid" || c === "product_id")
        : -1;
      const qtyCol = hasHeader ? firstCols.indexOf("quantity") : 1;

      const dataLines = hasHeader ? lines.slice(1) : lines;
      const items = dataLines
        .map((line) => line.split(",").map((c) => c.trim().replace(/^"|"$/g, "")))
        .map((cols) => {
          const qty = Number(cols[qtyCol >= 0 ? qtyCol : 1]);
          const pidVal = pidCol >= 0 ? Number(cols[pidCol]) : NaN;
          const skuVal = skuCol >= 0 ? cols[skuCol] : (!hasHeader ? cols[0] : "");
          return {
            productId: Number.isFinite(pidVal) && pidVal > 0 ? pidVal : undefined,
            sku: skuVal || undefined,
            quantity: Number.isFinite(qty) ? Math.floor(qty) : -1,
          };
        })
        .filter((item) => item.productId || item.sku);

      if (items.length === 0) {
        toast({
          title: "Invalid CSV",
          description: "Provide columns like sku,quantity or productId,quantity.",
          variant: "destructive",
        });
        return;
      }

      const result = await dispatch(
        importInventoryCsv({ branchId: branch.id, items })
      ).unwrap();

      toast({
        title: "CSV Import Complete",
        description: `Created: ${result.created}, Updated: ${result.updated}, Failed: ${result.failed}`,
        variant: result.failed > 0 && result.created + result.updated === 0 ? "destructive" : "default",
      });
      dispatch(getInventoryByBranch(branch.id));
    } catch (err) {
      toast({
        title: "CSV Import Failed",
        description: err || "Failed to import inventory CSV",
        variant: "destructive",
      });
    } finally {
      setImportingCsv(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
        <div className="flex gap-2">
          <Button className="gap-2" onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Inventory
          </Button>
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleCsvFileChange}
          />
          <Button
            variant="outline"
            className="gap-2"
            disabled={importingCsv || !branch?.id}
            onClick={() => csvInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {importingCsv ? "Importing..." : "Import CSV"}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <InventoryFilters
        searchTerm={searchTerm}
        onSearch={(e) => setSearchTerm(e.target.value)}
        category={category}
        onCategoryChange={setCategory}
        products={products}
        inventoryRows={inventoryRows}
        filteredRows={filteredRows}
      />


      {/* Table */}
      <InventoryTable rows={filteredRows} onEdit={handleOpenEditDialog} />

      {/* Add/Edit Dialog (reused) */}
      <InventoryFormDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
       
        selectedProductId={selectedProductId}
        setSelectedProductId={setSelectedProductId}
        quantity={quantity}
        setQuantity={setQuantity}
        onSubmit={handleAddInventory}
        mode="add"
      />
      <InventoryFormDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
       
        selectedProductId={editProductId}
        setSelectedProductId={setEditProductId}
        quantity={editQuantity}
        setQuantity={setEditQuantity}
        onSubmit={handleUpdateInventory}
        mode="edit"
      />
    </div>
  );
};

export default Inventory;
