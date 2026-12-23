import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { getToken } from "@/utils/authStorage";
import EmployeeStats from "./EmployeeStats";
import EmployeeTable from "./EmployeeTable";
import {
  AddEmployeeDialog,
  EditEmployeeDialog,
  ResetPasswordDialog,
  PerformanceDialog,
} from "./EmployeeDialogs";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  createBranchEmployee,
  findBranchEmployees,
  updateEmployee,
} from "../../../Redux Toolkit/features/employee/employeeThunks";

const VALID_BRANCH_ROLES = ["ROLE_BRANCH_MANAGER", "ROLE_BRANCH_CASHIER"];

const getStatusColor = (status) => {
  if (status === "Active") {
    return "text-green-500";
  } else if (status === "Inactive") {
    return "text-red-500";
  } else {
    return "text-gray-500";
  }
};

const BranchEmployees = () => {
  // const [employees, setEmployees] = useState([]); // Initialize with empty array
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] =
    useState(false);
  const [isPerformanceDialogOpen, setIsPerformanceDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const { toast } = useToast();
  const dispatch = useDispatch();
  const { branch } = useSelector((state) => state.branch);
  const { employees } = useSelector((state) => state.employee);
  const { userProfile } = useSelector((state) => state.user);

  const handleAddEmployee = async (newEmployeeData) => {
    const targetBranchId = branch?.id ?? userProfile?.branchId;
    if (targetBranchId) {
      try {
        await dispatch(
          createBranchEmployee({
            employee: {
              ...newEmployeeData,
              username: newEmployeeData.email.split("@")[0],
            },
            branchId: targetBranchId,
            token: getToken(),
          })
        ).unwrap();
        toast({
          title: "Employee Added",
          description: `${newEmployeeData.fullName} added successfully.`,
        });
        setIsAddDialogOpen(false);
      } catch (err) {
        toast({
          title: "Failed to Add Employee",
          description: err || "Could not create employee.",
          variant: "destructive",
        });
      }
    }
  };

  const handleEditEmployee = async (updatedEmployeeData) => {
    if (selectedEmployee?.id) {
      try {
        await dispatch(
          updateEmployee({
            employeeId: selectedEmployee.id,
            employeeDetails: updatedEmployeeData,
            token: getToken(),
          })
        ).unwrap();
        toast({
          title: "Employee Updated",
          description: `${updatedEmployeeData.fullName} updated successfully.`,
        });
        setIsEditDialogOpen(false);
      } catch (err) {
        toast({
          title: "Update Failed",
          description: err || "Could not update employee.",
          variant: "destructive",
        });
      }
    }
  };

    useEffect(() => {
      if (branch?.id) {
        dispatch(
          findBranchEmployees({
            branchId: branch?.id
          })
        );
      }
    }, [dispatch, branch?.id]);

  // const handleEditEmployee = (updatedEmployeeData) => {
  //   const updatedEmployees = employees.map((employee) =>
  //     employee.id === updatedEmployeeData.id
  //       ? {
  //           ...updatedEmployeeData,
  //           status: updatedEmployeeData.loginAccess ? "Active" : "Inactive",
  //         }
  //       : employee
  //   );
  //   setEmployees(updatedEmployees);
  //   setIsEditDialogOpen(false);
  // };

  const handleResetPassword = async (newPassword) => {
    if (!selectedEmployee?.id || !newPassword) return;
    try {
      await dispatch(
        updateEmployee({
          employeeId: selectedEmployee.id,
          employeeDetails: {
            fullName: selectedEmployee.fullName,
            email: selectedEmployee.email,
            phone: selectedEmployee.phone,
            role: selectedEmployee.role,
            branchId: selectedEmployee.branchId ?? branch?.id ?? userProfile?.branchId,
            password: newPassword,
          },
          token: getToken(),
        })
      ).unwrap();
      toast({
        title: "Password Reset",
        description: `Password updated for ${selectedEmployee.fullName}.`,
      });
      setIsResetPasswordDialogOpen(false);
    } catch (err) {
      toast({
        title: "Reset Failed",
        description: err || "Failed to reset password.",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (employee) => {
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  };

  const openResetPasswordDialog = (employee) => {
    setSelectedEmployee(employee);
    setIsResetPasswordDialogOpen(true);
  };

  const openPerformanceDialog = (employee) => {
    setSelectedEmployee(employee);
    setIsPerformanceDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">
          Employee Management
        </h1>
        <AddEmployeeDialog
          isAddDialogOpen={isAddDialogOpen}
          setIsAddDialogOpen={setIsAddDialogOpen}
          handleAddEmployee={handleAddEmployee}
          roles={VALID_BRANCH_ROLES}
        />
      </div>
      <EmployeeStats employees={employees} />
      <EmployeeTable
        employees={employees}
        getStatusColor={getStatusColor}
        openEditDialog={openEditDialog}
        openResetPasswordDialog={openResetPasswordDialog}
        openPerformanceDialog={openPerformanceDialog}
      />

      <EditEmployeeDialog
        isEditDialogOpen={isEditDialogOpen}
        setIsEditDialogOpen={setIsEditDialogOpen}
        selectedEmployee={selectedEmployee}
        handleEditEmployee={handleEditEmployee}
        roles={VALID_BRANCH_ROLES}
      />

      <ResetPasswordDialog
        isResetPasswordDialogOpen={isResetPasswordDialogOpen}
        setIsResetPasswordDialogOpen={setIsResetPasswordDialogOpen}
        selectedEmployee={selectedEmployee}
        handleResetPassword={handleResetPassword}
      />

      <PerformanceDialog
        isPerformanceDialogOpen={isPerformanceDialogOpen}
        setIsPerformanceDialogOpen={setIsPerformanceDialogOpen}
        selectedEmployee={selectedEmployee}
        branchId={branch?.id ?? userProfile?.branchId}
      />
    </div>
  );
};

export default BranchEmployees;
