import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, Sparkles, CheckCircle } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { googleLoginAPI, loginAPI, registerAPI } from '../services/allAPI';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';



function Auth() {
// store data from form
  const [userDetails,setUserDetails] = useState({
    username:"", email:"", password:""
  })
  const navigate = useNavigate()
   const [isLogin, setIsLogin] = useState(true);
  // console.log(userDetails);

  const handleRegister = async (e)=>{
    e.preventDefault()
    const {username, password, email} = userDetails
    if(username && password && email){
        // toast.success('API call')
        try{
          const result = await registerAPI(userDetails)
          console.log(result);
          if(result.status==200){
            toast.success("registration successful")
            setUserDetails({username:"",email:"", password:""})
            navigate('/login')
          }else if(result.status==409){
            toast.warning(result.response.data)
            setUserDetails({username:"",email:"", password:""})
            navigate('/login')
          }else{
            console.log(result);
            toast.error("something went wrong")
            setUserDetails({username:"",email:"", password:""})
          }
          
        }catch(err){
          console.log(err);
        }
    }else{
        toast.info("please fill the form completely")
    }

  }
  

  

  // login
  const handleLogin = async(e)=>{
    e.preventDefault()
    const {email,password} = userDetails
    if(email && password){
      // toast.success("api call")
      try{
        // api call
        const result = await loginAPI(userDetails)
        console.log(result);
        if(result.status==200){
          toast.success("login successfull..!!!")
          sessionStorage.setItem("token",result.data.token)
          sessionStorage.setItem("user",JSON.stringify(result.data.user))
          setTimeout(()=>{
            if(result.data.user.role=='admin'){
              navigate('/admin')
            }else{
              navigate('/')
            }
          },2500)
        }else if(result.status==401 || result.status==404){
          toast.warning(result.response.data)
          userDetails({username:"", email:"", password:""})
        }else{
          toast.error("something went wrong..!!!")
          userDetails({})
        }
      }catch(err){
        console.log(err);
      }
    }else{
         toast.info("please fill the form completely")
      }
  }

const handleGoogleLogin = async(credentialResponse)=>{

    console.log("inside handlegooglelogin");
    console.log(credentialResponse);
    const decode = jwtDecode(credentialResponse.credential)
    console.log(decode);
    // email, name ,picture
    const result = await googleLoginAPI({username:decode.name,email:decode.email,password:'googlePassword',picture:decode.picture})
    if(result.status==200){
          toast.success("login successfull..!!!")
          sessionStorage.setItem("token",result.data.token)
          sessionStorage.setItem("user",JSON.stringify(result.data.user))
          setTimeout(()=>{
            if(result.data.user.role=='admin'){
              navigate('/admin')
            }else{
              navigate('/')
            }
          },2500)
        }else{
          toast.error("something went wrong..!!!")
          userDetails({})
        }
    
    
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
      {/* Auth Modal */}
      <div className="bg-white rounded-3xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-pink-500 via-purple-600 to-blue-600 p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.2),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.15),transparent_40%)]"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-8 h-8 animate-pulse" />
                <span className="text-2xl font-bold">LuXora</span>
              </div>
              <button className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <h2 className="text-3xl font-bold mb-2">
              {isLogin ? 'Welcome Back!' : 'Join LuXora'}
            </h2>
            <p className="text-white/90">
              {isLogin 
                ? 'Sign in to continue your beauty journey' 
                : 'Create an account and discover premium beauty services'}
            </p>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-8">
          {/* REGISTER FORM */}
          {!isLogin && (
            <div>
              {/* Name Field */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text" 
                    onChange={(e) => setUserDetails({ ...userDetails, username: e.target.value })} 
                    value={userDetails.username}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email" 
                   onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })} 
                    value={userDetails.email}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="password" 
                    onChange={(e) => setUserDetails({ ...userDetails, password: e.target.value })} 
                    value={userDetails.password}
                    className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="mb-6">
                <label className="flex items-start gap-2 cursor-pointer group">
                  <input 
                    type="checkbox"
                    className="w-4 h-4 mt-0.5 text-pink-500 rounded focus:ring-pink-500 cursor-pointer"
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors">
                    I agree to the{' '}
                    <button type="button" className="text-pink-500 hover:text-pink-600 font-semibold">
                      Terms & Conditions
                    </button>
                    {' '}and{' '}
                    <button type="button" className="text-pink-500 hover:text-pink-600 font-semibold">
                      Privacy Policy
                    </button>
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button 
                onClick={handleRegister} 
                className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold rounded-xl hover:from-pink-600 hover:to-purple-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                Create Account
                <CheckCircle className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* LOGIN FORM */}
          {isLogin && (
            <div>
              {/* Email Field */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email" 
                   onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })} 
                    value={userDetails.email}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="password" 
                   onChange={(e) => setUserDetails({ ...userDetails, password: e.target.value })} 
                    value={userDetails.password}
                    className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Remember Me / Forgot Password */}
              <div className="flex items-center justify-between mb-6">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input 
                    type="checkbox"
                    className="w-4 h-4 text-pink-500 rounded focus:ring-pink-500 cursor-pointer"
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors">Remember me</span>
                </label>
                <button 
                  type="button"
                  className="text-sm text-pink-500 hover:text-pink-600 font-semibold transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Submit Button */}
              <button 
                onClick={handleLogin} 
                className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold rounded-xl hover:from-pink-600 hover:to-purple-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                Sign In
                <CheckCircle className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Social Login */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">Or continue with</span>
              </div>
            </div>

            <div className="mt-4 flex justify-center items-center">
              <GoogleLogin
  onSuccess={credentialResponse => {
    handleGoogleLogin(credentialResponse);
  }}
  onError={() => {
    console.log('Login Failed');
  }}
/>
            </div>
          </div>

          {/* Toggle Auth Mode */}
          <p className="text-center text-gray-600 text-sm mt-6">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-pink-500 font-bold hover:text-pink-600 transition-colors hover:underline"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        theme='colored'
      />
    </div>
  );
}

export default Auth;