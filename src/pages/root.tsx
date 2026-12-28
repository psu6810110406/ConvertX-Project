import { randomInt } from "node:crypto";

import { JWTPayloadSpec } from "@elysiajs/jwt";
import { Elysia, t } from "elysia";

import { BaseHtml } from "../components/base";
import { Header } from "../components/header";
import { getAllTargets } from "../converters/main";
import db from "../db/db";
import { User } from "../db/types";
import {
  ACCOUNT_REGISTRATION,
  ALLOW_UNAUTHENTICATED,
  BRANDING,
  HIDE_HISTORY,
  HTTP_ALLOWED,
  UNAUTHENTICATED_USER_SHARING,
  WEBROOT,
} from "../helpers/env";
import { FIRST_RUN, userService } from "./user";

export const root = new Elysia().use(userService).get(
  "/",
  async ({ jwt, redirect, cookie: { auth, jobId } }) => {
    if (!ALLOW_UNAUTHENTICATED) {
      if (FIRST_RUN) {
        return redirect(`${WEBROOT}/setup`, 302);
      }

      if (!auth?.value) {
        return redirect(`${WEBROOT}/login`, 302);
      }
    }

    // validate jwt
    let user: ({ id: string } & JWTPayloadSpec) | false = false;
    if (ALLOW_UNAUTHENTICATED) {
      // Check if the current cookie is already a valid session
      if (auth?.value) {
        try {
          const verifiedUser = await jwt.verify(auth.value);
          if (verifiedUser && verifiedUser.id) {
            const numericId = Number.parseInt(verifiedUser.id);
            // IDs below the anonymous range (excluding shared 0) are registered users
            const isRegistered = numericId > 0 && numericId < 2 ** 24;
            if (
              !isRegistered ||
              db.query("SELECT * FROM users WHERE id = ?").as(User).get(verifiedUser.id)
            ) {
              user = verifiedUser;
            }
          }
        } catch {
          // Invalid cookie, fall through to anonymous creation
        }
      }

      // If no valid session found, create an anonymous user
      if (!user) {
        const newUserId = String(
          UNAUTHENTICATED_USER_SHARING
            ? 0
            : randomInt(2 ** 24, Math.min(2 ** 48 + 2 ** 24 - 1, Number.MAX_SAFE_INTEGER)),
        );
        const accessToken = await jwt.sign({
          id: newUserId,
        });

        user = { id: newUserId };

        // Use existing cookie if it exists, otherwise set a new one
        if (auth) {
          auth.set({
            value: accessToken,
            httpOnly: true,
            secure: !HTTP_ALLOWED,
            maxAge: 24 * 60 * 60,
            sameSite: "strict",
          });
        } else {
          return {
            message: "No auth cookie, perhaps your browser is blocking cookies.",
          };
        }
      }
    } else if (auth?.value) {
      user = await jwt.verify(auth.value);

      if (
        user !== false &&
        user.id &&
        (Number.parseInt(user.id) < 2 ** 24 || !ALLOW_UNAUTHENTICATED)
      ) {
        // Make sure user exists in db
        const existingUser = db.query("SELECT * FROM users WHERE id = ?").as(User).get(user.id);

        if (!existingUser) {
          if (auth?.value) {
            auth.remove();
          }
          return redirect(`${WEBROOT}/login`, 302);
        }
      }
    }

    if (!user) {
      return redirect(`${WEBROOT}/login`, 302);
    }

    // create a new job
    db.query("INSERT INTO jobs (user_id, date_created) VALUES (?, ?)").run(
      user.id,
      new Date().toISOString(),
    );

    const { id } = db
      .query("SELECT id FROM jobs WHERE user_id = ? ORDER BY id DESC")
      .get(user.id) as { id: number };

    if (!jobId) {
      return { message: "Cookies should be enabled to use this app." };
    }

    jobId.set({
      value: id,
      httpOnly: true,
      secure: !HTTP_ALLOWED,
      maxAge: 24 * 60 * 60,
      sameSite: "strict",
    });

    console.log("jobId set to:", id);

    return (
      <BaseHtml webroot={WEBROOT}>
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
            .convert-page-wrapper {
              flex: 1;
              background-color: #eef0f3;
              padding: 32px 16px 120px;
              min-height: calc(100vh - 140px);
              font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            }
            .convert-container {
              width: 100%;
              max-width: 760px;
              margin: 0 auto;
            }
            .convert-header {
              text-align: center;
              margin-bottom: 24px;
            }
            .convert-title {
              font-size: 28px;
              margin: 0 0 6px;
              color: #1f2937;
              font-weight: 400;
            }
            .convert-title strong {
              font-weight: 700;
              color: #111827;
            }
            .convert-subtitle {
              font-size: 14px;
              color: #6b7280;
              margin: 0;
            }
            .convert-card {
              background: #ffffff;
              border: 1px solid #e5e7eb;
              border-radius: 6px;
              padding: 24px;
              box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
              margin-bottom: 16px;
            }
            .convert-section-title {
              font-size: 15px;
              font-weight: 600;
              color: #111827;
              margin: 0 0 14px;
            }
            .file-list-wrap {
              max-height: 40vh;
              overflow-y: auto;
              margin-bottom: 14px;
            }
            #file-list {
              width: 100%;
              border-collapse: collapse;
              background: #f9fafb;
              border-radius: 6px;
              overflow: hidden;
            }
            #file-list tr {
              border-bottom: 1px solid #e5e7eb;
            }
            #file-list tr:last-child {
              border-bottom: none;
            }
            #file-list td {
              padding: 12px 14px;
              font-size: 14px;
              color: #1f2937;
            }
            #file-list td:first-child {
              max-width: 30vw;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
              font-weight: 500;
            }
            #dropzone {
              position: relative;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 8px;
              height: 170px;
              width: 100%;
              border: 2px dashed #cbd5e1;
              border-radius: 6px;
              background-color: #f8fafc;
              color: #4b5563;
              font-size: 14px;
              transition: all 0.2s ease;
              box-sizing: border-box;
            }
            #dropzone:hover {
              border-color: #2563eb;
              background-color: #eff6ff;
            }
            #dropzone.dragover {
              border: 3px dashed #2563eb;
              background-color: #dbeafe;
            }
            .dropzone-icon {
              width: 32px;
              height: 32px;
              color: #2563eb;
            }
            #dropzone b {
              color: #2563eb;
            }
            .convert-search-input {
              width: 100%;
              padding: 12px 14px;
              font-size: 14px;
              color: #1f2937;
              background-color: #ffffff;
              border: 1px solid #d1d5db;
              border-radius: 4px;
              outline: none;
              box-sizing: border-box;
              transition: border-color 0.2s, box-shadow 0.2s;
            }
            .convert-search-input::placeholder {
              color: #9ca3af;
            }
            .convert-search-input:focus {
              border-color: #2563eb;
              box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
            }
            .select_container {
              position: relative;
            }
            .convert_to_popup {
              position: absolute;
              z-index: 20;
              left: 0;
              right: 0;
              top: 6px;
              margin: 0;
              max-height: 320px;
              overflow-y: auto;
              overflow-x: hidden;
              background: #ffffff;
              border: 1px solid #d1d5db;
              border-radius: 6px;
              box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
              flex-direction: column;
            }
            .convert_to_popup.hidden {
              display: none;
            }
            .convert_to_group {
              display: flex;
              flex-direction: column;
              width: 100%;
              padding: 14px 16px;
              border-bottom: 1px solid #e5e7eb;
              box-sizing: border-box;
            }
            .convert_to_group:last-child {
              border-bottom: none;
            }
            .convert_to_group header {
              font-size: 14px;
              font-weight: 700;
              color: #111827;
              margin-bottom: 8px;
            }
            .convert_to_target {
              display: flex;
              flex-wrap: wrap;
              gap: 6px;
              margin: 0;
              padding: 0;
              list-style: none;
            }
            .target {
              padding: 6px 12px;
              font-size: 13px;
              font-weight: 500;
              color: #1f2937;
              background-color: #f3f4f6;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
              cursor: pointer;
              transition: all 0.15s ease;
            }
            .target:hover {
              background-color: #2563eb;
              border-color: #2563eb;
              color: #ffffff;
            }
            .convert-submit-btn {
              width: 100%;
              padding: 12px 16px;
              background-color: #2563eb;
              color: #ffffff;
              font-size: 15px;
              font-weight: 600;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              transition: background-color 0.2s, opacity 0.2s;
            }
            .convert-submit-btn:hover:not(:disabled) {
              background-color: #1d4ed8;
            }
            .convert-submit-btn:disabled {
              cursor: not-allowed;
              opacity: 0.5;
            }
          `}</style>
          <main class="convert-page-wrapper">
            <div class="convert-container">
              <div class="convert-header">
                <h1 class="convert-title">
                  <strong>Convert</strong> Files
                </h1>
                <p class="convert-subtitle">อัปโหลดไฟล์และเลือกรูปแบบที่ต้องการแปลงได้ทันที</p>
              </div>

              <div class="convert-card">
                <h2 class="convert-section-title">1. เลือกไฟล์ที่ต้องการแปลง</h2>
                <div class="file-list-wrap">
                  <table id="file-list" />
                </div>
                <div id="dropzone">
                  <svg
                    class="dropzone-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.8"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
                    />
                  </svg>
                  <span>
                    <b>Choose a file</b> or drag it here
                  </span>
                  <input
                    type="file"
                    name="file"
                    multiple
                    class="absolute inset-0 size-full cursor-pointer opacity-0"
                    style="position: absolute; inset: 0; width: 100%; height: 100%; cursor: pointer; opacity: 0;"
                  />
                </div>
              </div>

              <form
                method="post"
                action={`${WEBROOT}/convert`}
                style="position: relative; width: 100%;"
              >
                <input type="hidden" name="file_names" id="file_names" />
                <div class="convert-card">
                  <h2 class="convert-section-title">2. เลือกรูปแบบไฟล์ปลายทาง</h2>
                  <input
                    type="search"
                    name="convert_to_search"
                    placeholder="Search for conversions (เช่น pdf, png, jpg, mp4)"
                    autocomplete="off"
                    class="convert-search-input"
                  />
                  <div class="select_container">
                    <article class="convert_to_popup hidden">
                      {Object.entries(getAllTargets()).map(([converter, targets]) => (
                        <article class="convert_to_group" data-converter={converter}>
                          <header safe>{converter}</header>
                          <ul class="convert_to_target">
                            {targets.map((target) => (
                              <button
                                tabindex={0}
                                class="target"
                                data-value={`${target},${converter}`}
                                data-target={target}
                                data-converter={converter}
                                type="button"
                                safe
                              >
                                {target}
                              </button>
                            ))}
                          </ul>
                        </article>
                      ))}
                    </article>

                    {/* Hidden element which determines the format to convert the file too and the converter to use */}
                    <select name="convert_to" aria-label="Convert to" required hidden>
                      <option selected disabled value="">
                        Convert to
                      </option>
                      {Object.entries(getAllTargets()).map(([converter, targets]) => (
                        <optgroup label={converter}>
                          {targets.map((target) => (
                            <option value={`${target},${converter}`} safe>
                              {target}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                </div>
                <input
                  class="convert-submit-btn"
                  type="submit"
                  value="Convert"
                  disabled
                />
              </form>
            </div>
          </main>
          <script src="script.js" defer />
        </>
      </BaseHtml>
    );
  },
  {
    cookie: t.Cookie({
      auth: t.Optional(t.String()),
      jobId: t.Optional(t.String()),
    }),
  },
);