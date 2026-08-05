import React from 'react';
import { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore.js';
import {
  Mail,
  MessageSquare,
  User,
  Lock,
  Loader,
  Eye,
  EyeOff,
} from "lucide-react";
import { Link } from 'react-router-dom';
import toast from "react-hot-toast";

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",

  });

  const { signup, isSigningUp } = useAuthStore();

  const validateForm = () => {
    if (!formData.fullName.trim()) return toast.error("Full Name is required");
    if (!formData.email.trim()) return toast.error("Email is required");
    if(!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(formData.email.trim())) return toast.error("Invalid email");
    if (!formData.password.trim()) return toast.error("Password is required");
    if (formData.password.length < 8) return toast.error("Password must be at least 8 characters");

    return true;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    

    const isValid = validateForm();

    if (!isValid) return;
    const { fullName, email, password } = formData;
    
    try {
      await signup({ fullName, email, password });
      
    } catch (error) {
      console.error(error);
    }
  };

  return (<div className="min-h-screen grid place-items-center bg-base-200">
    {/*left side*/}
    <div className="flex flex-col justify-center items-center p-6 sm:p-12">
      <div className="w-[450px] space-y-8">
        {/*logo*/}
        <div className="text-center mb-8">
          <div className="flex flex-col items-center gap-2 group">
            <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center
          group-hover:bg-primary/20 transition-colors">
              <MessageSquare className="size-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mt-2"> Create an Account</h1>
            <p className="text-base-content/60"> Get started with your free account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Full Name</span>
            </label>

            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                <User className="w-10 h-5 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="eg. Akhilesh"
                className={'input input-bordered w-full pl-12 pr-10'}
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Email</span>
            </label>
            <div className='relative'>
              <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                <Mail className="w-10 h-5 text-gray-500" />
              </div>
              <input
                type="email"
                placeholder="youremail@example.com"
                className={'input input-bordered w-full pl-12 pr-10'}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Password</span>
            </label>

            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                <Lock className="w-10 h-5 text-gray-500" />
              </div>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="input input-bordered w-full pl-12 pr-10"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />

              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="size-5 text-base-content/40" />
                ) : (
                  <Eye className="size-5 text-base-content/40" />
                )}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={isSigningUp}>
            {isSigningUp ? (
              <>
                <Loader className="size-5 animate-spin" />
                Loading...
              </>
            ) : (
              "Create Account"
            )}

          </button>

        </form>
        <div className="text-center">
          <p className="text-base-content/60">
            Already have and account? {""}
            <Link to="/login" className='link link-primary'>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  </div>
  );
};

export default SignUpPage