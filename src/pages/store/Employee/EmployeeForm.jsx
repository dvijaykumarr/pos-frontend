import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllBranchesByStore } from "@/Redux Toolkit/features/branch/branchThunks";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { getToken } from "@/utils/authStorage";

  const getValidationSchema = (isEditing) =>
    Yup.object({
      fullName: Yup.string().required("Employee name is required"),
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
      phone: Yup.string().required("Phone number is required"),
      role: Yup.string().required("Role is required"),
      branchId: Yup.string().when("role", {
        is: (role) =>
          role === "ROLE_BRANCH_MANAGER" ||
          role === "ROLE_BRANCH_CASHIER" ||
          role === "ROLE_BRANCH_ADMIN",
        then: (schema) => schema.required("Branch is required"),
        otherwise: (schema) => schema.notRequired(),
      }),
      password: isEditing
        ? Yup.string().min(8, "Password must be at least 8 characters").optional()
        : Yup.string()
            .min(8, "Password must be at least 8 characters")
            .required("Password is required"),
    });

const EmployeeForm = ({ initialData, onSubmit, roles }) => {
  const dispatch = useDispatch();
  const { branches, branch } = useSelector((state) => state.branch);
  const { store } = useSelector((state) => state.store);
  const { userProfile } = useSelector((state) => state.user);
  const isEditing = Boolean(initialData?.id);
  const isStoreLevelUser =
    userProfile?.role === "ROLE_STORE_ADMIN" ||
    userProfile?.role === "ROLE_STORE_MANAGER";
  const branchOptions = isStoreLevelUser
    ? branches
    : branch
    ? [branch]
    : userProfile?.branchId
    ? [{ id: userProfile.branchId, name: userProfile.branchName || `Branch #${userProfile.branchId}` }]
    : [];

  useEffect(() => {
    const jwt = getToken();
    if (isStoreLevelUser && store?.id && jwt) {
      dispatch(
        getAllBranchesByStore({
          storeId: store.id,
          jwt,
        })
      );
    }
  }, [dispatch, isStoreLevelUser, store?.id]);

  const formik = useFormik({
    initialValues: initialData
      ? {
          ...initialData,
          password: initialData.password || "",
          branchId: initialData.branchId
            ? String(initialData.branchId)
            : !isStoreLevelUser && (branch?.id || userProfile?.branchId)
            ? String(branch?.id || userProfile?.branchId)
            : "",
        }
      : {
          fullName: "",
          email: "",
          password: "",
          phone: "",
          role: "",
          branchId: !isStoreLevelUser && (branch?.id || userProfile?.branchId)
            ? String(branch?.id || userProfile?.branchId)
            : "",
        },
    validationSchema: getValidationSchema(isEditing),
    onSubmit: (values) => {
      onSubmit({
        ...values,
        branchId: values.branchId ? Number(values.branchId) : null,
      });
    },
  });

  useEffect(() => {
    if (initialData) {
      formik.setValues({
        ...initialData,
        password: initialData.password || "",
        branchId: initialData.branchId ? String(initialData.branchId) : "",
      });
    } else {
      formik.resetForm();
    }
  }, [initialData]);

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4 py-2 pr-2">
      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          name="fullName"
          value={formik.values.fullName}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Enter employee name"
        />
        {formik.touched.fullName && formik.errors.fullName ? (
          <div className="text-red-500 text-sm">{formik.errors.fullName}</div>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Enter email address"
        />
        {formik.touched.email && formik.errors.email ? (
          <div className="text-red-500 text-sm">{formik.errors.email}</div>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Enter password"
        />
        {formik.touched.password && formik.errors.password ? (
          <div className="text-red-500 text-sm">{formik.errors.password}</div>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          name="phone"
          value={formik.values.phone}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Enter phone number"
        />
        {formik.touched.phone && formik.errors.phone ? (
          <div className="text-red-500 text-sm">{formik.errors.phone}</div>
        ) : null}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Select
            value={formik.values.role}
            onValueChange={(value) => {
            formik.setFieldValue("role", value);
            if (
              value !== "ROLE_BRANCH_MANAGER" &&
              value !== "ROLE_BRANCH_CASHIER" &&
              value !== "ROLE_BRANCH_ADMIN"
            ) {
              formik.setFieldValue("branchId", "");
            }
          }}
            onOpenChange={() => formik.setFieldTouched("role", true)}
            className="w-full"
          >
            <SelectTrigger>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              {roles?.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {formik.touched.role && formik.errors.role ? (
            <div className="text-red-500 text-sm">{formik.errors.role}</div>
          ) : null}
        </div>
        {(formik.values.role === "ROLE_BRANCH_MANAGER" ||
          formik.values.role === "ROLE_BRANCH_CASHIER" ||
          formik.values.role === "ROLE_BRANCH_ADMIN") && (
          <div className="space-y-2">
            <Label htmlFor="branchId">Branch</Label>
            <Select
              value={formik.values.branchId}
              onValueChange={(value) => formik.setFieldValue("branchId", value)}
              onOpenChange={() => formik.setFieldTouched("branchId", true)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select branch" />
              </SelectTrigger>
              <SelectContent>
                {branchOptions.map((b) => (
                  <SelectItem key={b.id} value={String(b.id)}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formik.touched.branchId && formik.errors.branchId ? (
              <div className="text-red-500 text-sm">{formik.errors.branchId}</div>
            ) : null}
          </div>
        )}
      </div>
      <div className="flex justify-end pt-4">
        <Button type="submit" className="">
          {initialData ? "Save Changes" : "Add Employee"}
        </Button>
      </div>
    </form>
  );
};

export default EmployeeForm;
