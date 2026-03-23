import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGoogleSignUp = () => {
    toast({
      title: "Google Sign Up",
      description: "Google authentication would be integrated here."
    });
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.password && formData.confirmPassword) {
      if (formData.password !== formData.confirmPassword) {
        toast({
          title: "Error",
          description: "Passwords do not match.",
          variant: "destructive"
        });
        return;
      }
      toast({
        title: "Sign Up Successful",
        description: "Welcome to Algorooms!"
      });
      navigate('/dashboard');
    } else {
      toast({
        title: "Error",
        description: "Please fill in all fields.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Hero Section */}
      <div className="hidden lg:flex lg:w-[60%] bg-gradient-to-br from-blue-50 via-purple-50 to-blue-100 relative overflow-hidden">
        {/* Logo */}
        <div className="absolute top-8 left-12 flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center transform rotate-45">
            <div className="w-4 h-4 bg-white transform -rotate-45 clip-triangle"></div>
          </div>
          <span className="text-2xl font-bold text-gray-900">Algorooms</span>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-40 left-32 text-2xl text-gray-400">×</div>
        <div className="absolute top-32 right-96 text-2xl text-gray-400">~</div>
        <div className="absolute bottom-96 left-40 text-2xl text-gray-400">◊</div>
        <div className="absolute top-80 left-52 text-2xl text-gray-400">—</div>
        <div className="absolute bottom-72 right-[40%] text-2xl text-gray-400">~</div>

        {/* Main Content */}
        <div className="flex flex-col justify-center px-24 z-10 relative">
          <h1 className="text-6xl font-bold text-gray-900 leading-tight mb-12">
            Turn ideas<br />
            into winning<br />
            trades<span className="text-blue-600">.</span>
          </h1>

          {/* Blue Card */}
          <div className="bg-blue-600 rounded-xl p-8 max-w-md shadow-xl relative">
            <p className="text-white text-xl font-medium leading-relaxed">
              Test. Optimize. Execute.<br />
              All in one place.
            </p>
            <div className="absolute -right-2 top-1/2 -translate-y-1/2 rotate-90 text-xs text-white opacity-70">
              www.Algorooms.com
            </div>
            <div className="absolute -top-3 -right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-600 cursor-pointer">
              ×
            </div>
            <div className="absolute -top-8 right-20 text-gray-400">~</div>
          </div>

          {/* Bottom Section */}
          <div className="mt-16 flex items-center justify-between">
            <div className="flex gap-2">
              <span className="text-sm text-gray-700 font-medium">#Trading</span>
              <span className="text-sm text-gray-700 font-medium">#Stockmarket</span>
              <span className="text-sm text-gray-700 font-medium">#Strategy</span>
            </div>
            <button className="text-gray-900 font-medium hover:text-blue-600 transition-colors">
              Try now
            </button>
          </div>
        </div>
      </div>

      {/* Right Side - Sign Up Form */}
      <div className="w-full lg:w-[40%] bg-white flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-blue-600 mb-3">Sign Up</h2>
          <p className="text-gray-600 mb-8">
            Create an account to start adding strategies to your trades!
          </p>

          {/* Google Sign Up Button */}
          <button
            onClick={handleGoogleSignUp}
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 rounded-lg py-3 px-4 hover:bg-gray-50 transition-colors mb-6"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g clipPath="url(#clip0_140_892)">
                <path fillRule="evenodd" clipRule="evenodd" d="M23.52 12.2727C23.52 11.4218 23.4436 10.6036 23.3018 9.81818H12V14.46H18.4582C18.18 15.96 17.3345 17.2309 16.0636 18.0818V21.0927H19.9418C22.2109 19.0036 23.52 15.9273 23.52 12.2727Z" fill="#4285F4"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M12 24C15.24 24 17.9564 22.9254 19.9418 21.0927L16.0636 18.0818C14.9891 18.8018 13.6145 19.2272 12 19.2272C8.87455 19.2272 6.22909 17.1163 5.28546 14.28H1.27637V17.3891C3.25091 21.3109 7.30909 24 12 24Z" fill="#34A853"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M5.28545 14.28C5.04545 13.56 4.90909 12.7909 4.90909 12C4.90909 11.2091 5.04545 10.44 5.28545 9.71999V6.6109H1.27636C0.463636 8.2309 0 10.0636 0 12C0 13.9364 0.463636 15.7691 1.27636 17.3891L5.28545 14.28Z" fill="#FBBC05"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M12 4.77273C13.7618 4.77273 15.3436 5.37818 16.5873 6.56727L20.0291 3.12545C17.9509 1.18909 15.2345 0 12 0C7.30909 0 3.25091 2.68909 1.27637 6.61091L5.28546 9.72C6.22909 6.88364 8.87455 4.77273 12 4.77273Z" fill="#EA4335"/>
              </g>
              <defs>
                <clipPath id="clip0_140_892">
                  <rect width="24" height="24" rx="6" fill="white"/>
                </clipPath>
              </defs>
            </svg>
            <span className="text-gray-700 font-medium">Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-gray-300"></div>
            <span className="text-gray-500 text-sm">Or</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>

          {/* Sign Up Form */}
          <form onSubmit={handleSignUp}>
            <div className="mb-4">
              <Input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full bg-gray-100 border-0 rounded-lg py-3 px-4 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="mb-4">
              <Input
                type="email"
                name="email"
                placeholder="Email Id"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full bg-gray-100 border-0 rounded-lg py-3 px-4 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="mb-4 relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full bg-gray-100 border-0 rounded-lg py-3 px-4 pr-12 focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className="mb-6 relative">
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full bg-gray-100 border-0 rounded-lg py-3 px-4 pr-12 focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
            >
              Sign Up
            </Button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-6">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/')}
              className="text-blue-600 font-medium hover:underline"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;