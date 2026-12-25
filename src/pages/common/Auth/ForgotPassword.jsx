import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { Mail, ShoppingCart, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { forgotPassword } from "@/Redux Toolkit/features/auth/authThunk";
import { clearForgotPasswordState } from "@/Redux Toolkit/features/auth/authSlice";
import { ThemeToggle } from "../../../components/theme-toggle";

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const {
    forgotPasswordLoading,
    forgotPasswordSuccess,
    forgotPasswordError,
  } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearForgotPasswordState());
  }, [dispatch]);

  useEffect(() => {
    if (forgotPasswordError) {
      toast({
        title: "Error",
        description: forgotPasswordError,
        variant: "destructive",
      });
    }
  }, [forgotPasswordError, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    await dispatch(forgotPassword(email.trim()));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">POS Pro</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Forgot Password</h1>
          <p className="text-muted-foreground mt-2">
            Enter your account email to receive password reset instructions
          </p>
        </div>

        <div className="bg-card rounded-2xl shadow-xl p-8">
          {forgotPasswordSuccess ? (
            <div className="text-center space-y-4">
              <div className="w-14 h-14 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold">Reset Instructions Sent</h3>
              <p className="text-sm text-muted-foreground">
                If an account exists for {email}, password reset instructions have been processed.
              </p>
              <Link to="/auth/login" className="block">
                <Button className="w-full">Back to Login</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={forgotPasswordLoading}>
                {forgotPasswordLoading ? "Sending..." : "Send Reset Link"}
              </Button>

              <Link
                to="/auth/login"
                className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
