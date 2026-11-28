import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import '../styles/SignIn.css';

// Constants
const LOADING_DELAY_MS = 1500;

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
  const [isLoading, setIsLoading] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const heroRef = useRef(null);

  // Parallax mouse movement effect
  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      const x = (clientX / innerWidth - 0.5) * 20;
      const y = (clientY / innerHeight - 0.5) * 20;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []); // Empty deps is correct - event handler doesn't depend on external values
  /* eslint-enable react-hooks/exhaustive-deps */

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGoogleSignUp = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleSignUp = async (e) => {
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
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, LOADING_DELAY_MS));
      setIsLoading(false);
      toast({
        title: "Sign Up Successful",
        description: "Welcome to OZO TRADE!"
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
    <div className="min-h-screen flex signin-container">
      {/* Left Side - Advanced Hero Section */}
      <div 
        ref={heroRef}
        className="hidden lg:flex lg:w-[60%] hero-section relative overflow-hidden"
      >
        {/* Animated gradient background */}
        <div className="animated-gradient"></div>
        
        {/* Floating particles */}
        <div className="particles">
          {[...Array(20)].map((_, i) => (
            <div key={`particle-${i}`} className={`particle particle-${i % 5}`}></div>
          ))}
        </div>

        {/* Logo with entrance animation */}
        <div className="absolute top-8 left-12 flex items-center gap-2 logo-container animate-slide-down">
          <div className="logo-icon">
            <div className="logo-inner"></div>
          </div>
          <span className="text-2xl font-bold text-gray-900">OZO TRADE</span>
        </div>

        {/* Decorative Elements with parallax */}
        <div 
          className="decorative-element deco-1"
          style={{ transform: `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px)` }}
        >×</div>
        <div 
          className="decorative-element deco-2"
          style={{ transform: `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px)` }}
        >~</div>
        <div 
          className="decorative-element deco-3"
          style={{ transform: `translate(${mousePosition.x * 0.6}px, ${mousePosition.y * 0.6}px)` }}
        >◊</div>
        <div 
          className="decorative-element deco-4"
          style={{ transform: `translate(${mousePosition.x * 0.4}px, ${mousePosition.y * 0.4}px)` }}
        >—</div>
        <div 
          className="decorative-element deco-5"
          style={{ transform: `translate(${mousePosition.x * 0.7}px, ${mousePosition.y * 0.7}px)` }}
        >~</div>

        {/* Main Content with animations */}
        <div className="flex flex-col justify-center px-24 z-10 relative">
          <h1 className="hero-title animate-fade-in-up">
            Turn ideas<br />
            into winning<br />
            trades<span className="text-glow">.</span>
          </h1>

          {/* Glassmorphism Blue Card with 3D effect */}
          <div 
            className="glass-card animate-fade-in-up-delay"
            style={{ 
              transform: `perspective(1000px) rotateY(${mousePosition.x * 0.2}deg) rotateX(${-mousePosition.y * 0.2}deg)` 
            }}
          >
            <div className="card-shine"></div>
            <p className="text-white text-xl font-medium leading-relaxed relative z-10">
              Test. Optimize. Execute.<br />
              All in one place.
            </p>
            <div className="card-url">
              www.OzoTrade.com
            </div>
            <div className="card-close">
              ×
            </div>
            <div className="card-deco">~</div>
            
            {/* Animated sparkles */}
            <Sparkles className="sparkle sparkle-1" size={16} />
            <Sparkles className="sparkle sparkle-2" size={12} />
          </div>

          {/* Bottom Section with animation */}
          <div className="mt-16 flex items-center justify-between animate-fade-in-up-delay-2">
            <div className="flex gap-2">
              <span className="hashtag">#Trading</span>
              <span className="hashtag">#Stockmarket</span>
              <span className="hashtag">#Strategy</span>
            </div>
            <button className="try-now-btn">
              Try now
              <span className="btn-arrow">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Side - Advanced Sign Up Form */}
      <div className="w-full lg:w-[40%] bg-white flex items-center justify-center p-8 form-section">
        <div className="w-full max-w-md animate-fade-in">
          <h2 className="form-title">
            Sign Up
            <div className="title-underline"></div>
          </h2>
          <p className="text-gray-600 mb-8">
            Create an account to start adding strategies to your trades!
          </p>

          {/* Google Sign Up Button with hover effect */}
          <button
            onClick={handleGoogleSignUp}
            className="google-btn"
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
            <div className="btn-ripple"></div>
          </button>

          {/* Animated Divider */}
          <div className="divider-container">
            <div className="divider-line"></div>
            <span className="divider-text">Or</span>
            <div className="divider-line"></div>
          </div>

          {/* Advanced Sign Up Form */}
          <form onSubmit={handleSignUp}>
            <div className="mb-4 input-wrapper">
              <Input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleInputChange}
                className="advanced-input"
              />
              <div className="input-focus-border"></div>
            </div>

            <div className="mb-4 input-wrapper">
              <Input
                type="email"
                name="email"
                placeholder="Email Id"
                value={formData.email}
                onChange={handleInputChange}
                className="advanced-input"
              />
              <div className="input-focus-border"></div>
            </div>

            <div className="mb-4 relative input-wrapper">
              <Input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                className="advanced-input pr-12"
              />
              <div className="input-focus-border"></div>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="eye-toggle"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className="mb-6 relative input-wrapper">
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="advanced-input pr-12"
              />
              <div className="input-focus-border"></div>
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="eye-toggle"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="login-btn"
            >
              {isLoading ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                'Sign Up'
              )}
              <div className="btn-glow"></div>
            </button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-6">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="signup-link"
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