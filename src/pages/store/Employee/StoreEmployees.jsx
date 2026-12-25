import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmployeeForm, EmployeeTable } from ".";
import { useDispatch, useSelector } from "react-redux";
import {
  createStoreEmployee,
  findStoreEmployees,
  updateEmployee,
  deleteEmployee,
} from "@/Redux Toolkit/features/employee/employeeThunks";
import { storeAdminRole } from "../../../utils/userRole";
import { getToken } from "@/utils/authStorage";
import { useToast } from "@/components/ui/use-toast";

export default function StoreEmployees() {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { employees } = useSelector((state) => state.employee);
  const { store } = useSelector((state) => state.store);
  const { userProfile } = useSelector((state) => state.user);
  const isStoreAdmin = userProfile?.role === "ROLE_STORE_ADMIN";

  useEffect(() => {
    const token = getToken();
    if (store?.id && token) {
      dispatch(
        findStoreEmployees({
          storeId: store.id,
          token,
        })
      );
    }
  }, [dispatch, store?.id]);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState(null);

  const handleAddEmployee = async (newEmployeeData) => {
    const token = getToken();
    if (!store?.id || !token) return;
    try {
      await dispatch(
        createStoreEmployee({
          employee: {
            ...newEmployeeData,
            storeId: store.id,
            username: newEmployeeData.email.split("@")[0],
          },
          storeId: store.id,
          token,
        })
      ).unwrap();
      toast({
        title: "Success",
        description: "Employee created successfully",
      });
      setIsAddDialogOpen(false);
    } catch (err) {
      toast({
        title: "Error",
        description: err || "Failed to create employee",
        variant: "destructive",
      });
    }
  };

  const handleEditEmployee = async (updatedEmployeeData) => {
    const token = getToken();
    if (!currentEmployee?.id || !token) return;
    try {
      await dispatch(
        updateEmployee({
          employeeId: currentEmployee.id,
          employeeDetails: updatedEmployeeData,
          token,
        })
      ).unwrap();
      toast({
        title: "Success",
        description: "Employee updated successfully",
      });
      setIsEditDialogOpen(false);
    } catch (err) {
      toast({
        title: "Error",
        description: err || "Failed to update employee",
        variant: "destructive",
      });
    }
  };

  const handleDeleteEmployee = async (id) => {
    const token = getToken();
    if (!token || !isStoreAdmin) return;
    try {
      await dispatch(deleteEmployee({ employeeId: id, token })).unwrap();
      toast({
        title: "Success",
        description: "Employee deleted successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err || "Failed to delete employee",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (employee) => {
    setCurrentEmployee(employee);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">
          Employee Management
        </h1>
        {isStoreAdmin && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="mr-2 h-4 w-4" /> Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
              </DialogHeader>
              <EmployeeForm
                onSubmit={handleAddEmployee}
                initialData={{
                  fullName: "",
                  email: "",
                  password: "",
                  phone: "",
                  role: "",
                  branchId: "",
                }}
                roles={storeAdminRole}
              />
            </DialogContent>
          </Dialog>
        )}

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Employee</DialogTitle>
            </DialogHeader>
            <EmployeeForm
              onSubmit={handleEditEmployee}
              roles={storeAdminRole}
              initialData={
                currentEmployee
                  ? {
                      ...currentEmployee,
                      branchId: currentEmployee.branchId || "",
                    }
                  : null
              }
            />
          </DialogContent>
        </Dialog>
      </div>

      <EmployeeTable
        employees={employees}
        onEdit={openEditDialog}
        onDelete={handleDeleteEmployee}
        canDelete={isStoreAdmin}
      />
    </div>
  );
}
