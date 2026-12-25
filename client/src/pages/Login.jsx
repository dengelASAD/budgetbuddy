import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthAside from '../components/AuthAside';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) setError('');
  };

  const validate = () => {
    const nextErrors = {};
    const email = formData.email.trim();
    if (!email) {
      nextErrors.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!formData.password) {
      nextErrors.password = 'Password is required.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError('');
    try {
      const signedInUser = await login(formData.email.trim(), formData.password);
      toast.success(`Welcome back, ${signedInUser.name}`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to sign in. Check your credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-md border bg-white px-3 py-2 text-[14px] text-[#141413] placeholder:text-[#A1A19B] transition-colors focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[#E11D48] focus:border-[#E11D48] focus:ring-[#E11D48]/15'
        : 'border-[#D4D4CD] focus:border-[#141413] focus:ring-[#141413]/10'
    }`;

  return (
    <div className="flex min-h-screen bg-[#FAF9F7]">
      <AuthAside />

      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-[360px]">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="16" height="16" rx="4" fill="#141413" />
              <path
                d="M6 12.5V8.5M10 12.5V6.5M14 12.5V10"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-[14px] font-semibold tracking-[-0.02em] text-[#141413]">
              BudgetBuddy
            </span>
          </div>

          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-[#141413]">
            Sign in
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#5C5C57]">
            Enter your credentials to access your ledger.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-[13px] text-[#BE123C]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[12.5px] font-medium text-[#141413]">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@domain.com"
                className={inputClass(Boolean(fieldErrors.email))}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-[12px] font-medium text-[#BE123C]">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[12.5px] font-medium text-[#141413]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  className={`${inputClass(Boolean(fieldErrors.password))} pr-10`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#8C8C85] hover:text-[#141413] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-[12px] font-medium text-[#BE123C]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-md bg-[#141413] px-4 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#2A2A27] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Signing in…' : 'Continue'}
            </button>
          </form>

          <p className="mt-6 text-[13px] text-[#5C5C57]">
            New to BudgetBuddy?{' '}
            <Link
              to="/register"
              className="font-medium text-[#141413] underline underline-offset-4 hover:text-[#5C5C57]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
