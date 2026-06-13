import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authAPI } from '../../services';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmitEmail = async (data) => {
    setLoading(true);
    try {
      const res = await authAPI.forgotPassword(data.email);
      setSent(true);
      if (res.data.data.resetToken) setResetToken(res.data.data.resetToken);
      toast.success('Reset instructions sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  const onSubmitReset = async (data) => {
    setLoading(true);
    try {
      await authAPI.resetPassword({ token: data.token, password: data.password });
      toast.success('Password reset successful!');
      window.location.href = '/login';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900 p-4">
      <div className="relative w-full max-w-md card p-8 animate-slide-in">
        <Link to="/login" className="inline-flex items-center gap-2 text-dark-400 hover:text-dark-200 text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to login
        </Link>

        <h1 className="text-2xl font-bold text-dark-50 mb-2">Reset Password</h1>
        <p className="text-dark-400 mb-6">
          {sent ? 'Enter your new password below' : 'Enter your email to receive reset instructions'}
        </p>

        {!sent ? (
          <form onSubmit={handleSubmit(onSubmitEmail)} className="space-y-5">
            <Input
              label="Email"
              type="email"
              placeholder="admin@panditji.com"
              error={errors.email?.message}
              {...register('email', { required: 'Email is required' })}
            />
            <Button type="submit" loading={loading} className="w-full">Send Reset Link</Button>
          </form>
        ) : (
          <form onSubmit={handleSubmit(onSubmitReset)} className="space-y-5">
            <Input
              label="Reset Token"
              placeholder="Paste reset token"
              defaultValue={resetToken}
              error={errors.token?.message}
              {...register('token', { required: 'Token is required' })}
            />
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Min 6 characters' },
              })}
            />
            <Button type="submit" loading={loading} className="w-full">Reset Password</Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
