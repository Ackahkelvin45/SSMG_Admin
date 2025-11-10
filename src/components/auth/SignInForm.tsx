import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { useLoginUserMutation } from "../../features/auth/authSAPISlice.ts";
import { updateAccessToken } from "../../features/auth/authSlice";
import { useAppDispatch } from "../../app/store";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [loginUser, { isLoading }] = useLoginUserMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      const result = await loginUser({ username, password }).unwrap();

      dispatch(updateAccessToken(result.access));
      localStorage.setItem("refresh", result.refresh);
      localStorage.setItem("access", result.access);

      if (result.user?.id !== undefined && result.user?.id !== null) {
        localStorage.setItem("user_id", String(result.user.id));
      }

      navigate(from, { replace: true });
    } catch (err: any) {
      const apiMessage = err?.data?.detail || err?.error || "Login failed";
      setFormError(typeof apiMessage === "string" ? apiMessage : "Login failed");
    }
  };
  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
      
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign In
            </h1>
            <p className=" text-gray-500 dark:text-gray-400">
              Enter your user and password to sign in!
            </p>
          </div>
          <div>
          
           
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <Label>
                    Username <span className="text-error-500">*</span>{" "}
                  </Label>
                  <Input
                    value={username}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
                    placeholder="username"
                  />
                </div>
                <div>
                  <Label>
                    Password <span className="text-error-500">*</span>{" "}
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    
                  </div>
                  <Link
                    to="#!"
                    className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                  >
                    Forgot password?
                  </Link>
                </div>
                {formError && (
                  <div className="text-sm text-error-500">{formError}</div>
                )}
                <div>
                  <Button className="w-full" size="sm" disabled={isLoading}>
                    {
                  isLoading?
                    <div className="spinner"></div>:""
                    }
                    
                    Sign in
                  </Button>
                </div>
              </div>
            </form>

          
          </div>
        </div>
      </div>
    </div>
  );
}
