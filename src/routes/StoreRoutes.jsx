import React from "react";
import { Routes, Route, Navigate } from "react-router";
import { useSelector } from "react-redux";

// Import Store Admin/Manager pages
import StoreDashboard from "../pages/store/Dashboard/StoreDashboard";
import Branches from "../pages/store/Branch/Branches";
import Categories from "../pages/store/Category/Categories";
// import Employees from "../pages/store/Employee/StoreEmployees";
import Products from "../pages/store/Product/Products";
import { Dashboard } from "../pages/store/Dashboard";
import {
  Reports,
  Sales,
  Settings

} from "../pages/store/store-admin";
import StoreEmployees from "../pages/store/Employee/StoreEmployees";
import Stores from "../pages/store/storeInformation/Stores";
import PricingSection from "../pages/common/Landing/PricingSection";
import Upgrade from "../pages/store/upgrade/Upgrade";
import Alerts from "../pages/store/Alerts/Alerts";
import PageNotFound from "../pages/common/PageNotFound";

const StoreRoutes = () => {
  const { userProfile } = useSelector((state) => state.user);
  const isStoreAdmin = userProfile?.role === "ROLE_STORE_ADMIN";

  return (
    <Routes>
      <Route path="/" element={<StoreDashboard />}>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="branches" element={<Branches />} />
        <Route path="categories" element={<Categories />} />
        <Route path="employees" element={<StoreEmployees />} />
        <Route path="products" element={<Products />} />
        <Route
          path="stores"
          element={isStoreAdmin ? <Stores /> : <Navigate to="/store/dashboard" replace />}
        />
        
        <Route path="sales" element={<Sales />} />
      
        <Route path="reports" element={<Reports />} />
        <Route
          path="upgrade"
          element={isStoreAdmin ? <Upgrade /> : <Navigate to="/store/dashboard" replace />}
        />
        <Route path="settings" element={<Settings />} />
        <Route path="alerts" element={<Alerts />} />
        {/* Add more store-specific routes here as needed */}
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

export default StoreRoutes;
