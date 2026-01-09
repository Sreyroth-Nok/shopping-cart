import { useRef, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";
import axiosClient from "../axios-client";

export function Login() {
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [role, setRole] = useState("user");
  const [errors, setErrors] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setUser, setToken, token } = useStateContext();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const { data } = await axiosClient.get("/user");
          setUser(data);
          
          // Redirect based on role
          if (data.role === 'admin') {
            navigate('/dashboard', { replace: true });
          } else {
            navigate(location.state?.from || '/home', { replace: true });
          }
        } catch (err) {
          // If token is invalid, clear all stored data
          setToken(null);
          setUser(null);
          localStorage.clear();
          sessionStorage.clear();
        }
      }
    };
    
    checkAuth();
  }, [token]);

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setErrors(null);
    setIsSubmitting(true);

    const payload = {
      email: emailRef.current.value,
      password: passwordRef.current.value,
      role: role
    };

    try {
      const { data } = await axiosClient.post("/login", payload);
      
      // Set authorization header for subsequent requests
      axiosClient.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('role', data.user.role);

      // Redirect based on role
      if (data.user.role === 'admin') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate(location.state?.from || '/home', { replace: true });
      }
    } catch (error) {
      setIsSubmitting(false);
      if (error.response) {
        const { data } = error.response;
        if (data.message) {
          setErrors({
            email: [data.message]
          });
        } else if (data.errors) {
          setErrors(data.errors);
        }
      } else {
        setErrors({
          email: ['An error occurred. Please try again.']
        });
      }
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80"
          alt="Shopping"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-blue-800/80 flex flex-col items-center justify-center text-white p-12">
          <h1 className="text-4xl font-bold mb-4">Welcome to Our Store</h1>
          <p className="text-xl text-center text-gray-100 mb-8">
            Discover amazing products and shop with confidence
          </p>
          <div className="space-y-4 text-center mb-8">
            <p className="text-gray-200">✓ Wide range of products</p>
            <p className="text-gray-200">✓ Secure shopping experience</p>
            <p className="text-gray-200">✓ Fast delivery</p>
          </div>
          <Link
            to="/home"
            className="inline-flex items-center px-6 py-3 border-2 border-white text-base font-medium rounded-full text-white hover:bg-white hover:text-blue-600 transition-all duration-300 group"
          >
            Visit Store
            <svg
              className="ml-2 -mr-1 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </Link>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Welcome Back
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              {location.state?.from ? (
                "Please login to continue to your cart"
              ) : (
                "Please sign in to your account"
              )}
            </p>
          </div>

          {/* Role Toggle */}
          <div className="flex justify-center space-x-4 p-1 bg-gray-100 rounded-lg w-fit mx-auto">
            <button
              onClick={() => setRole("user")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                role === "user"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Customer Login
            </button>
            <button
              onClick={() => setRole("admin")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                role === "admin"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Admin Login
            </button>
          </div>

          {errors && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <div className="text-sm text-red-600">
                    {Object.keys(errors).map((key) => (
                      <p key={key} className="text-sm">{errors[key][0]}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={onSubmit}>
            <div className="rounded-md shadow-sm space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  ref={passwordRef}
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                  isSubmitting ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isSubmitting ? (
                  'Signing in...'
                ) : (
                  <>
                    <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                      <svg className="h-5 w-5 text-blue-500 group-hover:text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    Sign in as {role === "admin" ? "Administrator" : "Customer"}
                  </>
                )}
              </button>
            </div>

            <div className="text-center">
              <span className="text-gray-600">Don't have an account? </span>
              <Link 
                to="/signup" 
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Sign up now
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;