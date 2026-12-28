import { Elysia, t } from "elysia";

import { BaseHtml } from "../components/base";
import { Header } from "../components/header";
import db from "../db/db";
import { User } from "../db/types";
import {
  ACCOUNT_REGISTRATION,
  ALLOW_UNAUTHENTICATED,
  BRANDING,
  HIDE_HISTORY,
  HTTP_ALLOWED,
  WEBROOT,
} from "../helpers/env";
import { userService } from "../services/user";

export { userService } from "../services/user";

export let FIRST_RUN = db.query("SELECT * FROM users").get() === null || false;

function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      class="rounded-sm border border-red-500/40 bg-red-500/10 px-3 py-2 text-red-300"
      role="alert"
    >
      <p safe>{message}</p>
    </div>
  );
}

function LoginPage({ error, email = "" }: { error?: string; email?: string }) {
  return (
    <BaseHtml webroot={WEBROOT} title="ConvertX | Login">
      <>
        <Header
          webroot={WEBROOT}
          branding={BRANDING}
          accountRegistration={ACCOUNT_REGISTRATION}
          allowUnauthenticated={ALLOW_UNAUTHENTICATED}
          hideHistory={HIDE_HISTORY}
        />
        <style>{`
          .login-page-wrapper {
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: center;
            background-color: #eef0f3;
            padding: 40px 16px;
            min-height: calc(100vh - 140px);
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          }
          .login-container {
            width: 100%;
            max-width: 400px;
            text-align: center;
          }
          .login-title {
            font-size: 28px;
            margin: 0 0 20px;
            color: #1f2937;
            font-weight: 400;
          }
          .login-title strong {
            font-weight: 700;
            color: #111827;
          }
          .login-card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 28px 24px 24px;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
          }
          .login-subtitle {
            font-size: 14px;
            color: #4b5563;
            margin: 0 0 20px;
          }
          .login-error {
            margin-bottom: 14px;
            text-align: left;
            font-size: 13px;
            color: #b91c1c;
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 4px;
            padding: 8px 12px;
          }
          .input-group {
            position: relative;
            margin-bottom: 14px;
          }
          .input-group input {
            width: 100%;
            padding: 11px 40px 11px 14px;
            font-size: 14px;
            color: #1f2937;
            background-color: #ffffff;
            border: 1px solid #d1d5db;
            border-radius: 4px;
            outline: none;
            box-sizing: border-box;
            transition: border-color 0.2s, box-shadow 0.2s;
          }
          .input-group input::placeholder {
            color: #9ca3af;
          }
          .input-group input:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
          }
          .input-icon {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            width: 18px;
            height: 18px;
            color: #6b7280;
            pointer-events: none;
          }
          .login-submit-btn {
            width: 100%;
            padding: 11px 16px;
            margin-top: 6px;
            background-color: #2563eb;
            color: #ffffff;
            font-size: 15px;
            font-weight: 600;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            transition: background-color 0.2s;
          }
          .login-submit-btn:hover {
            background-color: #1d4ed8;
          }
          .login-divider {
            margin: 18px 0 14px;
            font-size: 13px;
            color: #6b7280;
          }
          .login-links {
            display: flex;
            flex-direction: column;
            gap: 6px;
            text-align: left;
          }
          .login-links a {
            font-size: 13px;
            color: #2563eb;
            text-decoration: none;
            font-weight: 500;
          }
          .login-links a:hover {
            text-decoration: underline;
          }
        `}</style>

        <main class="login-page-wrapper">
          <div class="login-container">
            <h1 class="login-title">
              <strong>Form</strong> Login
            </h1>

            <div class="login-card">
              <p class="login-subtitle">Login เข้าใช้งานระบบ ConvertX</p>

              {error ? (
                <div class="login-error" role="alert">
                  <p safe>{error}</p>
                </div>
              ) : null}

              <form method="post">
                <div class="input-group">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    autocomplete="email"
                    value={email}
                    autofocus
                    required
                  />
                  <svg
                    class="input-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                    <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                  </svg>
                </div>

                <div class="input-group">
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    autocomplete="current-password"
                    required
                  />
                  <svg
                    class="input-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3h7.5Z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </div>

                <button type="submit" class="login-submit-btn">
                  Login
                </button>
              </form>

              <div class="login-links">
                <a href={`${WEBROOT}/`}>กลับหน้าหลัก</a>
                {ACCOUNT_REGISTRATION ? (
                  <a href={`${WEBROOT}/register`}>สมัครสมาชิกใหม่</a>
                ) : null}
              </div>
            </div>
          </div>
        </main>
      </>
    </BaseHtml>
  );
}

function AccountPage({ email, error }: { email: string; error?: string }) {
  return (
    <BaseHtml webroot={WEBROOT} title="ConvertX | Account">
      <>
        <Header
          webroot={WEBROOT}
          branding={BRANDING}
          accountRegistration={ACCOUNT_REGISTRATION}
          allowUnauthenticated={ALLOW_UNAUTHENTICATED}
          hideHistory={HIDE_HISTORY}
          loggedIn
        />
        <style>{`
          .account-page-wrapper {
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: center;
            background-color: #eef0f3;
            padding: 40px 16px;
            min-height: calc(100vh - 140px);
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          }
          .account-container {
            width: 100%;
            max-width: 440px;
          }
          .account-title {
            font-size: 28px;
            margin: 0 0 20px;
            color: #1f2937;
            font-weight: 400;
            text-align: center;
          }
          .account-title strong {
            font-weight: 700;
            color: #111827;
          }
          .account-card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 28px 24px 24px;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
          }
          .account-subtitle {
            font-size: 14px;
            color: #4b5563;
            margin: 0 0 20px;
            text-align: center;
          }
          .account-error {
            margin-bottom: 16px;
            text-align: left;
            font-size: 13px;
            color: #b91c1c;
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 4px;
            padding: 8px 12px;
          }
          .account-field {
            margin-bottom: 16px;
          }
          .account-label {
            display: block;
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 6px;
          }
          .account-hint {
            font-weight: 400;
            color: #6b7280;
          }
          .account-input-group {
            position: relative;
          }
          .account-input-group input {
            width: 100%;
            padding: 11px 40px 11px 14px;
            font-size: 14px;
            color: #1f2937;
            background-color: #ffffff;
            border: 1px solid #d1d5db;
            border-radius: 4px;
            outline: none;
            box-sizing: border-box;
            transition: border-color 0.2s, box-shadow 0.2s;
          }
          .account-input-group input::placeholder {
            color: #9ca3af;
          }
          .account-input-group input:focus {
            border-color: #2563eb;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
          }
          .account-input-icon {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            width: 18px;
            height: 18px;
            color: #6b7280;
            pointer-events: none;
          }
          .account-submit-btn {
            width: 100%;
            padding: 11px 16px;
            margin-top: 6px;
            background-color: #2563eb;
            color: #ffffff;
            font-size: 15px;
            font-weight: 600;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            transition: background-color 0.2s;
          }
          .account-submit-btn:hover {
            background-color: #1d4ed8;
          }
          .account-divider {
            margin: 18px 0 14px;
            border-top: 1px solid #e5e7eb;
          }
          .account-links {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
          }
          .account-links a {
            color: #2563eb;
            text-decoration: none;
            font-weight: 500;
          }
          .account-links a:hover {
            text-decoration: underline;
          }
        `}</style>

        <main class="account-page-wrapper">
          <div class="account-container">
            <h1 class="account-title">
              <strong>Account</strong> Settings
            </h1>

            <div class="account-card">
              <p class="account-subtitle">จัดการข้อมูลอีเมลและรหัสผ่านของคุณ</p>

              {error ? (
                <div class="account-error" role="alert">
                  <p safe>{error}</p>
                </div>
              ) : null}

              <form method="post">
                <div class="account-field">
                  <label class="account-label" for="email">
                    Email
                  </label>
                  <div class="account-input-group">
                    <input
                      id="email"
                      type="email"
                      name="email"
                      placeholder="Email"
                      autocomplete="email"
                      value={email}
                      required
                    />
                    <svg
                      class="account-input-icon"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                      <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                    </svg>
                  </div>
                </div>

                <div class="account-field">
                  <label class="account-label" for="newPassword">
                    New Password{" "}
                    <span class="account-hint">(เว้นว่างไว้หากไม่ต้องการเปลี่ยน)</span>
                  </label>
                  <div class="account-input-group">
                    <input
                      id="newPassword"
                      type="password"
                      name="newPassword"
                      placeholder="New password"
                      autocomplete="new-password"
                    />
                    <svg
                      class="account-input-icon"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3h7.5Z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </div>
                </div>

                <div class="account-field">
                  <label class="account-label" for="password">
                    Current Password
                  </label>
                  <div class="account-input-group">
                    <input
                      id="password"
                      type="password"
                      name="password"
                      placeholder="Current password"
                      autocomplete="current-password"
                      required
                    />
                    <svg
                      class="account-input-icon"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M15.75 1.5a6.75 6.75 0 0 0-6.651 7.906c.067.39-.032.717-.221.906l-6.5 6.499a3 3 0 0 0-.878 2.121v2.818c0 .414.336.75.75.75H6a.75.75 0 0 0 .75-.75v-1.5h1.5A.75.75 0 0 0 9 19.5V18h1.5a.75.75 0 0 0 .53-.22l2.658-2.658c.19-.189.517-.288.906-.22A6.75 6.75 0 1 0 15.75 1.5Zm0 3a.75.75 0 0 0 0 1.5A2.25 2.25 0 0 1 18 8.25a.75.75 0 0 0 1.5 0 3.75 3.75 0 0 0-3.75-3.75Z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </div>
                </div>

                <button type="submit" class="account-submit-btn">
                  Update Account
                </button>
              </form>

              <div class="account-divider" />

              <div class="account-links">
                <a href={`${WEBROOT}/`}>&larr; กลับหน้าหลัก</a>
                <a href={`${WEBROOT}/history`}>ดูประวัติการแปลงไฟล์</a>
              </div>
            </div>
          </div>
        </main>
      </>
    </BaseHtml>
  );
}

export const user = new Elysia()
  .use(userService)
  .get("/setup", ({ redirect }) => {
    if (!FIRST_RUN) {
      return redirect(`${WEBROOT}/login`, 302);
    }

    return (
      <BaseHtml title="ConvertX | Setup" webroot={WEBROOT}>
        <>
          <style>{`
            .setup-page-wrapper {
              display: flex;
              flex: 1;
              align-items: center;
              justify-content: center;
              background-color: #eef0f3;
              padding: 40px 16px;
              min-height: calc(100vh - 60px);
              font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            }
            .setup-container {
              width: 100%;
              max-width: 400px;
              text-align: center;
            }
            .setup-title {
              font-size: 28px;
              margin: 0 0 20px;
              color: #1f2937;
              font-weight: 400;
            }
            .setup-title strong {
              font-weight: 700;
              color: #111827;
            }
            .setup-card {
              background: #ffffff;
              border: 1px solid #e5e7eb;
              border-radius: 6px;
              padding: 28px 24px 24px;
              box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
            }
            .setup-subtitle {
              font-size: 14px;
              color: #4b5563;
              margin: 0 0 20px;
            }
            .input-group {
              position: relative;
              margin-bottom: 14px;
            }
            .input-group input {
              width: 100%;
              padding: 11px 40px 11px 14px;
              font-size: 14px;
              color: #1f2937;
              background-color: #ffffff;
              border: 1px solid #d1d5db;
              border-radius: 4px;
              outline: none;
              box-sizing: border-box;
              transition: border-color 0.2s, box-shadow 0.2s;
            }
            .input-group input::placeholder {
              color: #9ca3af;
            }
            .input-group input:focus {
              border-color: #3b82f6;
              box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
            }
            .input-icon {
              position: absolute;
              right: 12px;
              top: 50%;
              transform: translateY(-50%);
              width: 18px;
              height: 18px;
              color: #6b7280;
              pointer-events: none;
            }
            .setup-submit-btn {
              width: 100%;
              padding: 11px 16px;
              margin-top: 6px;
              background-color: #2563eb;
              color: #ffffff;
              font-size: 15px;
              font-weight: 600;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              transition: background-color 0.2s;
            }
            .setup-submit-btn:hover {
              background-color: #1d4ed8;
            }
            .setup-footer {
              margin-top: 18px;
              font-size: 13px;
              color: #6b7280;
            }
            .setup-footer a {
              color: #2563eb;
              text-decoration: none;
            }
            .setup-footer a:hover {
              text-decoration: underline;
            }
          `}</style>
          <main class="setup-page-wrapper">
            <div class="setup-container">
              <h1 class="setup-title">
                <strong>ConvertX</strong> Setup
              </h1>
              <div class="setup-card">
                <p class="setup-subtitle">สร้างบัญชีผู้ดูแลระบบเริ่มต้น</p>
                <form method="post" action={`${WEBROOT}/register`}>
                  <div class="input-group">
                    <input
                      type="email"
                      name="email"
                      placeholder="Email"
                      autocomplete="email"
                      required
                    />
                    <svg
                      class="input-icon"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                      <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                    </svg>
                  </div>
                  <div class="input-group">
                    <input
                      type="password"
                      name="password"
                      placeholder="Password"
                      autocomplete="current-password"
                      required
                    />
                    <svg
                      class="input-icon"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3h7.5Z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </div>
                  <button type="submit" class="setup-submit-btn">
                    Create account
                  </button>
                </form>
                <div class="setup-footer">
                  Report any issues on{" "}
                  <a href="https://github.com/C4illin/ConvertX">GitHub</a>.
                </div>
              </div>
            </div>
          </main>
        </>
      </BaseHtml>
    );
  })
  .get("/register", ({ redirect }) => {
    if (!ACCOUNT_REGISTRATION) {
      return redirect(`${WEBROOT}/login`, 302);
    }

    return (
      <BaseHtml webroot={WEBROOT} title="ConvertX | Register">
        <>
          <Header
            webroot={WEBROOT}
            branding={BRANDING}
            accountRegistration={ACCOUNT_REGISTRATION}
            allowUnauthenticated={ALLOW_UNAUTHENTICATED}
            hideHistory={HIDE_HISTORY}
          />
          <main
            class={`
              w-full flex-1 px-2
              sm:px-4
            `}
          >
            <article class="article">
              <form method="post" class="flex flex-col gap-4">
                <fieldset class="mb-4 flex flex-col gap-4">
                  <label class="flex flex-col gap-1">
                    Email
                    <input
                      type="email"
                      name="email"
                      class="rounded-sm bg-neutral-800 p-3"
                      placeholder="Email"
                      autocomplete="email"
                      required
                    />
                  </label>
                  <label class="flex flex-col gap-1">
                    Password
                    <input
                      type="password"
                      name="password"
                      class="rounded-sm bg-neutral-800 p-3"
                      placeholder="Password"
                      autocomplete="current-password"
                      required
                    />
                  </label>
                </fieldset>
                <input type="submit" value="Register" class="w-full btn-primary" />
              </form>
            </article>
          </main>
        </>
      </BaseHtml>
    );
  })
  .post(
    "/register",
    async ({ body: { email, password }, set, redirect, jwt, cookie: { auth } }) => {
      if (!ACCOUNT_REGISTRATION && !FIRST_RUN) {
        return redirect(`${WEBROOT}/login`, 302);
      }

      if (FIRST_RUN) {
        FIRST_RUN = false;
      }

      const existingUser = await db.query("SELECT * FROM users WHERE email = ?").get(email);
      if (existingUser) {
        set.status = 400;
        return {
          message: "Email already in use.",
        };
      }
      const savedPassword = await Bun.password.hash(password);

      db.query("INSERT INTO users (email, password) VALUES (?, ?)").run(email, savedPassword);

      const user = db.query("SELECT * FROM users WHERE email = ?").as(User).get(email);

      if (!user) {
        set.status = 500;
        return {
          message: "Failed to create user.",
        };
      }

      const accessToken = await jwt.sign({
        id: String(user.id),
      });

      if (!auth) {
        set.status = 500;
        return {
          message: "No auth cookie, perhaps your browser is blocking cookies.",
        };
      }

      // set cookie
      auth.set({
        value: accessToken,
        httpOnly: true,
        secure: !HTTP_ALLOWED,
        maxAge: 60 * 60 * 24 * 7,
        sameSite: "strict",
      });

      return redirect(`${WEBROOT}/`, 302);
    },
    { body: "signIn" },
  )
  .get(
    "/login",
    async ({ jwt, redirect, cookie: { auth } }) => {
      if (FIRST_RUN) {
        return redirect(`${WEBROOT}/setup`, 302);
      }

      // if already logged in, redirect to home
      if (auth?.value) {
        const user = await jwt.verify(auth.value);

        if (user) {
          return redirect(`${WEBROOT}/`, 302);
        }

        auth.remove();
      }

      return <LoginPage />;
    },
    { body: "signIn", cookie: "optionalSession" },
  )
  .post(
    "/login",
    async function handler({ body, set, redirect, jwt, cookie: { auth } }) {
      const existingUser = db.query("SELECT * FROM users WHERE email = ?").as(User).get(body.email);

      if (!existingUser) {
        set.status = 403;
        return <LoginPage error="Invalid credentials." email={body.email} />;
      }

      const validPassword = await Bun.password.verify(body.password, existingUser.password);

      if (!validPassword) {
        set.status = 403;
        return <LoginPage error="Invalid credentials." email={body.email} />;
      }

      const accessToken = await jwt.sign({
        id: String(existingUser.id),
      });

      if (!auth) {
        set.status = 500;
        return {
          message: "No auth cookie, perhaps your browser is blocking cookies.",
        };
      }

      // set cookie
      auth.set({
        value: accessToken,
        httpOnly: true,
        secure: !HTTP_ALLOWED,
        maxAge: 60 * 60 * 24 * 7,
        sameSite: "strict",
      });

      return redirect(`${WEBROOT}/`, 302);
    },
    { body: "signIn" },
  )
  .get("/logoff", ({ redirect, cookie: { auth } }) => {
    if (auth?.value) {
      auth.remove();
    }

    return redirect(`${WEBROOT}/login`, 302);
  })
  .post("/logoff", ({ redirect, cookie: { auth } }) => {
    if (auth?.value) {
      auth.remove();
    }

    return redirect(`${WEBROOT}/login`, 302);
  })
  .get(
    "/account",
    async ({ user, redirect }) => {
      if (!user) {
        return redirect(`${WEBROOT}/`, 302);
      }

      const userData = db.query("SELECT * FROM users WHERE id = ?").as(User).get(user.id);

      if (!userData) {
        return redirect(`${WEBROOT}/`, 302);
      }

      return <AccountPage email={userData.email} />;
    },
    {
      auth: true,
    },
  )
  .post(
    "/account",
    async function handler({ body, set, redirect, jwt, cookie: { auth } }) {
      if (!auth?.value) {
        return redirect(`${WEBROOT}/login`, 302);
      }

      const user = await jwt.verify(auth.value);
      if (!user) {
        return redirect(`${WEBROOT}/login`, 302);
      }
      const existingUser = db.query("SELECT * FROM users WHERE id = ?").as(User).get(user.id);

      if (!existingUser) {
        if (auth?.value) {
          auth.remove();
        }
        return redirect(`${WEBROOT}/login`, 302);
      }

      const validPassword = await Bun.password.verify(body.password, existingUser.password);
      const emailValue = body.email || existingUser.email;

      if (!validPassword) {
        set.status = 403;
        return <AccountPage email={emailValue} error="Invalid credentials." />;
      }

      const fields = [];
      const values = [];

      if (body.email) {
        const existingEmailUser = db
          .query("SELECT id FROM users WHERE email = ?")
          .as(User)
          .get(body.email);
        if (existingEmailUser && existingEmailUser.id.toString() !== user.id) {
          set.status = 409;
          return <AccountPage email={emailValue} error="Email already in use." />;
        }
        fields.push("email");
        values.push(body.email);
      }
      if (body.newPassword) {
        fields.push("password");
        values.push(await Bun.password.hash(body.newPassword));
      }

      if (fields.length > 0) {
        db.query(
          `UPDATE users SET ${fields.map((field) => `${field}=?`).join(", ")} WHERE id=?`,
        ).run(...values, user.id);
      }

      return redirect(`${WEBROOT}/`, 302);
    },
    {
      body: t.Object({
        email: t.MaybeEmpty(t.String()),
        newPassword: t.MaybeEmpty(t.String()),
        password: t.String(),
      }),
      cookie: "session",
    },
  );