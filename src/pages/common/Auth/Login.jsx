import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  ShoppingCart, 
  ArrowLeft,
  CheckCircle
} from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '@/Redux Toolkit/features/auth/authThunk'
import { getUserProfile } from '../../../Redux Toolkit/features/user/userThunks'
import { startShift } from '../../../Redux Toolkit/features/shiftReport/shiftReportThunks'
import { ThemeToggle } from '../../../components/theme-toggle'
import { forgotPassword } from '../../../Redux Toolkit/features/auth/authThunk'
import { shouldRemember } from '@/utils/authStorage'

const Login = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [rememberMe, setRememberMe] = useState(() => shouldRemember())
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [forgotEmail, setForgotEmail] = useState('')

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { error, loading } = useSelector((state) => state.auth)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const resultAction = await dispatch(login({ ...formData, remember: rememberMe }))
      if (login.fulfilled.match(resultAction)) {
        toast({
          title: "Success",
          description: "Login successful!",
        })

        const user = resultAction.payload.user;
        const jwt = resultAction.payload.jwt;

        await dispatch(getUserProfile(jwt));

        // Redirect based on user role
        const userRole = user?.role;
        if (userRole === 'ROLE_ADMIN') {
          navigate('/super-admin');
        } else if (userRole === 'ROLE_BRANCH_CASHIER') {
          navigate('/cashier');
          dispatch(startShift()).catch(() => {});
        } else if (userRole === 'ROLE_STORE_ADMIN' || userRole === 'ROLE_STORE_MANAGER') {
          navigate('/store');
        } else if (userRole === 'ROLE_BRANCH_MANAGER' || userRole === 'ROLE_BRANCH_ADMIN') {
          navigate('/branch');
        } else {
          navigate('/');
        }
      } else {
        toast({
          title: "Error",
          description: resultAction.payload || 'Login failed',
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || 'Login failed',
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()

    try {
      const resultAction = await dispatch(forgotPassword(forgotEmail))
      if (forgotPassword.fulfilled.match(resultAction)) {
        setEmailSent(true)
        toast({
          title: "Success",
          description: "Password reset email sent!",
        })
      } else {
        toast({
          title: "Error",
          description: resultAction.payload || 'Failed to send reset email',
          variant: "destructive",
        })
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err?.message || 'Failed to send reset email',
        variant: "destructive",
      })
    }
  }

  const resetForgotPassword = () => {
    setShowForgotPassword(false)
    setEmailSent(false)
    setForgotEmail('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-4 relative">
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      
      <div className="w-full max-w-sm">
        {/* Logo and Back Button */}
        <div className="text-center mb-5">
         
          <div className="flex items-center justify-center space-x-2 mb-2.5">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">POS Pro</span>
          </div>
          <h1 className="text-xl font-bold text-foreground">
            {showForgotPassword ? 'Reset Password' : 'Welcome Back'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {showForgotPassword 
              ? 'Enter your email to receive reset instructions'
              : 'Sign in to your account to continue'
            }
          </p>
        </div>

        {/* Login Form */}
        {!showForgotPassword && !emailSent && (
          <div className="bg-card rounded-xl shadow-lg p-6 border">
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="pl-9 h-9 text-sm"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="pl-9 pr-10 h-9 text-sm"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center z-10"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me and Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-xs text-foreground">
                    Remember me
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-xs text-primary hover:text-primary/80 transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                className="w-full py-2 text-sm font-medium"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Signing in...
                  </div>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            {/* Demo Credentials Link */}
            <div className="mt-4 p-3 bg-muted rounded-lg text-center">
              <p className="text-xs text-muted-foreground leading-relaxed">
                For demo credentials, please visit{' '}
                <a
                  href="https://github.com/dvijaykumarr/multi-tenant-pos-system/blob/main/README.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary font-medium underline break-all hover:text-primary/80"
                >
                  https://github.com/dvijaykumarr/multi-tenant-pos-system/blob/main/README.md
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Forgot Password Form */}
        {showForgotPassword && !emailSent && (
          <div className="bg-card rounded-xl shadow-lg p-6 border">
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="block text-sm font-medium text-foreground mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input
                    type="email"
                    id="forgot-email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="pl-9 h-9 text-sm"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={resetForgotPassword}
                >
                  Back to Login
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary mr-2"></div>
                      Sending...
                    </div>
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Email Sent Success */}
        {emailSent && (
          <div className="bg-card rounded-xl shadow-lg p-6 border text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Check Your Email
            </h3>
            <p className="text-muted-foreground mb-6">
              We've sent password reset instructions to <strong>{forgotEmail}</strong>
            </p>
            <div className="space-y-3">
              <Button
                onClick={resetForgotPassword}
                className="w-full"
              >
                Back to Login
              </Button>
              <p className="text-sm text-muted-foreground">
                Didn't receive the email? Check your spam folder or{' '}
                <button
                  onClick={() => setEmailSent(false)}
                  className="text-primary hover:text-primary/80"
                >
                  try again
                </button>
              </p>
            </div>
          </div>
        )}

        {/* Footer
        <div className="text-center mt-8">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:text-primary/80 font-medium">
              Sign up
            </Link>
          </p>
        </div> */}
      </div>
    </div>
  )
}

export default Login 