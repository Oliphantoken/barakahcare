"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "../lib/api";

type AuthMode = "login" | "register";

export default function AuthPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const [mode, setMode] = useState<AuthMode>("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [registerCity, setRegisterCity] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerLoading, setRegisterLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") {
      setMode("register");
    }
  }, []);

  async function handleLogin(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/login?useCookies=true`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: loginEmail,
            password: loginPassword,
          }),
        }
      );

      if (!response.ok) {
        setLoginError("Invalid email or password.");
        return;
      }

      router.push("/dashboard");
    } catch {
      setLoginError("Could not connect to the server. Please try again.");
    } finally {
      setLoginEmail("");
      setLoginPassword("");
      setLoginError(null);
      setRegisterCity("");
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");
      setConfirmPassword("");
      setRegisterError(null);
      setRegisterLoading(false);
      setLoginLoading(false);
    }
  }

  async function handleRegister(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setRegisterError(null);

    if (registerPassword !== confirmPassword) {
      setRegisterError("Passwords do not match.");
      return;
    }

    setRegisterLoading(true);

    try {
      //1. Register the user
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: registerEmail,
          password: registerPassword,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setRegisterError(
          data.details ?? data.message ?? "Registration failed. Please check your details and try again. This app uses essential sign-in cookies. If you are using a private window or have third-party cookies blocked, please allow cookies for this site."
        );
        return;
      }


      //2. Login immediately to get the authentication cookie
      const loginResponse = await fetch(`${API_BASE_URL}/login?useCookies=true`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: registerEmail,
            password: registerPassword
          }),
        }
      );

      if (!loginResponse.ok) {
        setLoginError("Account created, but automatic login failed. Please log in manually.");
        setMode("login");
        return;
      }

      //3. Save the profile details
      const profileResponse = await fetch(`${API_BASE_URL}/me/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          displayName: registerName,
          city: registerCity
        }),
      });

      if (!profileResponse.ok) {
        let message = "Failed to complete profile registration. This app uses essential sign-in cookies. If you are using a private window or have third-party cookies blocked, please allow cookies for this site.";
        try {
          const data = await profileResponse.json();
          if (data?.message) message = data.message;
        } catch { }

        setRegisterError(message);
        return;
      }

      //4. Go to the dashboard
      router.push("/dashboard");

    } catch {
      setRegisterError("Could not connect to the server in time. Please try again. If you are using a private window or have third-party cookies blocked, please allow cookies for this site.");
    } finally {
      setRegisterLoading(false);
    }


  }

  const isLogin = mode === "login";

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <div className="page-grid">
        {/* Left: welcome text */}
        <section className="md:pt-8">
          <p className="eyebrow">
            {isLogin ? "Good to see you again" : "Join the community"}
          </p>
          <h1 className="mt-4">
            {isLogin ? "Welcome back." : "Create your account."}
          </h1>
          <p className="lead mt-3 max-w-xs">
            {isLogin
              ? "Log in to your BarakahCare account. Your help, work and volunteering stay in one place."
              : "Join BarakahCare to ask for help, earn, or volunteer in your neighbourhood."}
          </p>
        </section>

        {/* Right: form card */}
        <section className="card p-6 md:p-8">
          {isLogin ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-5">
              <div className="field">
                <label htmlFor="loginEmail" className="label">
                  Email address
                </label>
                <input
                  id="loginEmail"
                  name="loginEmail"
                  type="email"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                  placeholder="you@example.com"
                  className={`input ${loginError ? "input-error" : ""}`}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="loginPassword" className="label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="loginPassword"
                    name="loginPassword"
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(event) => setLoginPassword(event.target.value)}
                    placeholder="Enter your password"
                    className={`input pr-16 ${loginError ? "input-error" : ""}`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute inset-y-0 right-4 text-xs font-medium text-ink"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {loginError && (
                <div role="alert" className="flex flex-col gap-3">
                  <p className="field-error">{loginError}</p>
                  <div className="notice-error">
                    <p className="notice-title">Unable to log in</p>
                    <p>
                      Check your email address and password. Your account has
                      not been changed.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="btn-primary"
              >
                {loginLoading
                  ? "Logging in..."
                  : loginError
                    ? "Try again"
                    : "Log in"}
              </button>

              <p className="text-center text-xs text-muted">
                New here?{" "}
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className="link-quiet"
                >
                  Create an account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-5">
              <div className="field">
                <label htmlFor="registerName" className="label">
                  Name
                </label>
                <input
                  id="registerName"
                  name="registerName"
                  type="text"
                  value={registerName}
                  onChange={(event) => setRegisterName(event.target.value)}
                  className="input"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="registerCity" className="label">
                  City
                </label>
                <input
                  id="registerCity"
                  name="registerCity"
                  type="text"
                  value={registerCity}
                  onChange={(event) => setRegisterCity(event.target.value)}
                  className="input"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="registerEmail" className="label">
                  Email address
                </label>
                <input
                  id="registerEmail"
                  name="registerEmail"
                  type="email"
                  value={registerEmail}
                  onChange={(event) => setRegisterEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="input"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="registerPassword" className="label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="registerPassword"
                    name="registerPassword"
                    type={showPassword ? "text" : "password"}
                    value={registerPassword}
                    onChange={(event) =>
                      setRegisterPassword(event.target.value)
                    }
                    placeholder="Create a password"
                    className="input pr-16"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute inset-y-0 right-4 text-xs font-medium text-ink"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="confirmPassword" className="label">
                  Confirm password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat your password"
                  className="input"
                  required
                />
              </div>

              {registerError && (
                <p role="alert" className="notice-error">
                  {registerError}
                </p>
              )}

              <button
                type="submit"
                disabled={registerLoading}
                className="btn-primary"
              >
                {registerLoading ? "Creating account..." : "Create account"}
              </button>

              <p className="text-center text-xs text-muted">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="link-quiet"
                >
                  Log in
                </button>
              </p>
            </form>
          )}
        </section>
      </div>
    </main>
  );

}