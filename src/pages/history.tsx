import { Elysia } from "elysia";

import { BaseHtml } from "../components/base";
import { Header } from "../components/header";
import db from "../db/db";
import { Filename, Jobs } from "../db/types";
import {
  ALLOW_UNAUTHENTICATED,
  BRANDING,
  HIDE_HISTORY,
  LANGUAGE,
  TIMEZONE,
  WEBROOT,
} from "../helpers/env";
import { DeleteIcon } from "../icons/delete";
import { EyeIcon } from "../icons/eye";
import { userService } from "./user";

const getStatusBadgeClass = (status: string) => {
  const s = (status || "").toLowerCase();
  if (s.includes("done") || s.includes("complete") || s.includes("success")) {
    return "status-badge status-success";
  }
  if (s.includes("fail") || s.includes("error")) {
    return "status-badge status-error";
  }
  return "status-badge status-pending";
};

const historyStyles = `
  .history-page-wrapper {
    flex: 1;
    background-color: #eef0f3;
    padding: 32px 16px 80px;
    min-height: calc(100vh - 140px);
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .history-container {
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
  }
  .history-card {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 24px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
  }
  .history-top-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
  }
  .history-title {
    font-size: 24px;
    font-weight: 700;
    color: #111827;
    margin: 0 0 4px;
  }
  .history-subtitle {
    font-size: 13px;
    color: #6b7280;
    margin: 0;
  }
  .history-actions-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .hist-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    font-size: 14px;
    font-weight: 500;
    border-radius: 4px;
    border: 1px solid transparent;
    cursor: pointer;
    text-decoration: none;
    transition: background-color 0.2s, border-color 0.2s, opacity 0.2s;
  }
  .hist-btn svg {
    width: 16px;
    height: 16px;
  }
  .hist-btn-primary {
    background-color: #2563eb;
    color: #ffffff;
  }
  .hist-btn-primary:hover {
    background-color: #1d4ed8;
  }
  .hist-btn-danger {
    background-color: #ffffff;
    color: #dc2626;
    border-color: #fecaca;
  }
  .hist-btn-danger:hover:not(:disabled) {
    background-color: #fef2f2;
    border-color: #fca5a5;
  }
  .hist-btn-danger:disabled {
    cursor: not-allowed;
    color: #9ca3af;
    border-color: #e5e7eb;
    background-color: #f9fafb;
    opacity: 0.7;
  }
  .history-table-wrap {
    overflow-x: auto;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
  }
  .history-table {
    width: 100%;
    min-width: 640px;
    border-collapse: collapse;
    text-align: left;
    font-size: 14px;
  }
  .history-table thead {
    background-color: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
  }
  .history-table th {
    padding: 12px 14px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b7280;
  }
  .history-table td {
    padding: 14px;
    color: #1f2937;
    border-bottom: 1px solid #f3f4f6;
    vertical-align: middle;
  }
  .history-table tbody tr:last-child td {
    border-bottom: none;
  }
  .history-row:hover {
    background-color: #f8fafc;
  }
  .history-checkbox {
    width: 16px;
    height: 16px;
    cursor: pointer;
    accent-color: #2563eb;
  }
  .job-details-toggle {
    cursor: pointer;
    color: #6b7280;
    transition: color 0.15s;
  }
  .job-details-toggle:hover {
    color: #2563eb;
  }
  .job-details-toggle svg {
    width: 16px;
    height: 16px;
    display: inline-block;
    transition: transform 0.2s;
  }
  .files-pill {
    display: inline-block;
    padding: 2px 8px;
    font-size: 12px;
    font-weight: 500;
    border-radius: 4px;
    background-color: #f3f4f6;
    color: #374151;
  }
  .status-badge {
    display: inline-block;
    padding: 3px 10px;
    font-size: 12px;
    font-weight: 600;
    border-radius: 999px;
  }
  .status-success {
    background-color: #dcfce7;
    color: #166534;
  }
  .status-error {
    background-color: #fee2e2;
    color: #991b1b;
  }
  .status-pending {
    background-color: #dbeafe;
    color: #1e40af;
  }
  .row-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: 6px;
    border: 1px solid #e5e7eb;
    background-color: #ffffff;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.15s ease;
  }
  .icon-btn svg {
    width: 17px;
    height: 17px;
  }
  .icon-btn-view {
    color: #2563eb;
  }
  .icon-btn-view:hover {
    background-color: #eff6ff;
    border-color: #bfdbfe;
  }
  .icon-btn-delete {
    color: #dc2626;
  }
  .icon-btn-delete:hover {
    background-color: #fef2f2;
    border-color: #fecaca;
  }
  .hidden {
    display: none;
  }
  .details-row {
    background-color: #f8fafc;
  }
  .details-box {
    background-color: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 14px 16px;
  }
  .details-heading {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b7280;
    margin-bottom: 10px;
  }
  .detail-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    background-color: #f9fafb;
    border-radius: 4px;
    font-size: 13px;
    margin-bottom: 6px;
  }
  .detail-item:last-child {
    margin-bottom: 0;
  }
  .detail-filename {
    width: 44%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #374151;
    font-weight: 500;
  }
  .detail-output {
    width: 44%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #2563eb;
    font-weight: 500;
  }
  .detail-arrow {
    width: 16px;
    height: 16px;
    color: #2563eb;
    flex-shrink: 0;
  }
  .empty-state {
    padding: 48px 16px;
    text-align: center;
  }
  .empty-icon {
    width: 48px;
    height: 48px;
    margin: 0 auto 12px;
    border-radius: 999px;
    background-color: #eff6ff;
    color: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .empty-icon svg {
    width: 24px;
    height: 24px;
  }
  .empty-title {
    font-size: 15px;
    font-weight: 600;
    color: #111827;
    margin: 0 0 4px;
  }
  .empty-desc {
    font-size: 13px;
    color: #6b7280;
    margin: 0;
  }
  .back-link-wrap {
    margin-top: 16px;
    display: flex;
    justify-content: flex-start;
    font-size: 13px;
  }
  .back-link-wrap a {
    color: #2563eb;
    text-decoration: none;
    font-weight: 500;
  }
  .back-link-wrap a:hover {
    text-decoration: underline;
  }
`;

export const history = new Elysia().use(userService).get(
  "/history",
  async ({ redirect, user }) => {
    if (HIDE_HISTORY) {
      return redirect(`${WEBROOT}/`, 302);
    }

    if (!user) {
      return redirect(`${WEBROOT}/login`, 302);
    }

    let userJobs = db
      .query("SELECT * FROM jobs WHERE user_id = ?")
      .as(Jobs)
      .all(user.id)
      .reverse();

    for (const job of userJobs) {
      const files = db
        .query("SELECT * FROM file_names WHERE job_id = ?")
        .as(Filename)
        .all(job.id);

      job.finished_files = files.length;
      job.files_detailed = files;
    }

    // Filter out jobs with no files
    userJobs = userJobs.filter((job) => job.num_files > 0);

    return (
      <BaseHtml webroot={WEBROOT} title="ConvertX | History">
        <>
          <Header
            webroot={WEBROOT}
            branding={BRANDING}
            allowUnauthenticated={ALLOW_UNAUTHENTICATED}
            hideHistory={HIDE_HISTORY}
            loggedIn
          />
          <style>{historyStyles}</style>
          <main class="history-page-wrapper">
            <div class="history-container">
              <article class="history-card">
                {/* Header Section */}
                <div class="history-top-bar">
                  <div>
                    <h1 class="history-title">Conversion History</h1>
                    <p class="history-subtitle">
                      ดูประวัติและดาวน์โหลดไฟล์ที่แปลงเสร็จแล้วทั้งหมด ({userJobs.length} รายการ)
                    </p>
                  </div>

                  <div class="history-actions-bar">
                    <div id="delete-selected-container">
                      <button
                        id="delete-selected-btn"
                        class="hist-btn hist-btn-danger"
                        disabled
                      >
                        <DeleteIcon />
                        <span>
                          Delete Selected (<span id="selected-count">0</span>)
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Table Card */}
                <div class="history-table-wrap">
                  <table class="history-table">
                    <thead>
                      <tr>
                        <th style="width: 44px; text-align: center;">
                          <input
                            type="checkbox"
                            id="select-all"
                            class="history-checkbox"
                            title="Select all"
                          />
                        </th>
                        <th style="width: 36px;">
                          <span style="display: none;">Expand details</span>
                        </th>
                        <th>Time</th>
                        <th>Files</th>
                        <th>Files Done</th>
                        <th>Status</th>
                        <th style="text-align: right;">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userJobs.length === 0 ? (
                        <tr>
                          <td colspan="7" class="empty-state">
                            <div class="empty-icon">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke-width="1.5"
                                stroke="currentColor"
                              >
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                                />
                              </svg>
                            </div>
                            <p class="empty-title">ยังไม่มีประวัติการแปลงไฟล์</p>
                            <p class="empty-desc">
                              เมื่อคุณอัปโหลดและแปลงไฟล์ รายการจะแสดงที่นี่
                            </p>
                          </td>
                        </tr>
                      ) : (
                        userJobs.map((job) => (
                          <>
                            <tr id={`job-row-${job.id}`} class="history-row">
                              <td style="text-align: center;">
                                <input
                                  type="checkbox"
                                  class="history-checkbox"
                                  data-checkbox-type="job"
                                  data-job-id={job.id}
                                />
                              </td>
                              <td
                                class="job-details-toggle"
                                data-job-id={job.id}
                              >
                                <svg
                                  id={`arrow-${job.id}`}
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke-width="2"
                                  stroke="currentColor"
                                >
                                  <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M8.25 4.5l7.5 7.5-7.5 7.5"
                                  />
                                </svg>
                              </td>
                              <td style="white-space: nowrap; font-weight: 500; color: #111827;" safe>
                                {new Date(job.date_created).toLocaleTimeString(LANGUAGE, {
                                  timeZone: TIMEZONE,
                                })}
                              </td>
                              <td>
                                <span class="files-pill">
                                  {job.num_files} files
                                </span>
                              </td>
                              <td>
                                <span style="font-weight: 500; color: #374151;">{job.finished_files}</span>
                                <span style="color: #9ca3af;"> / {job.num_files}</span>
                              </td>
                              <td>
                                <span class={getStatusBadgeClass(job.status)} safe>
                                  {job.status}
                                </span>
                              </td>
                              <td>
                                <div class="row-actions">
                                  <a
                                    class="icon-btn icon-btn-view"
                                    href={`${WEBROOT}/results/${job.id}`}
                                    title="View results"
                                  >
                                    <EyeIcon />
                                  </a>
                                  <form
                                    action={`${WEBROOT}/delete/${job.id}`}
                                    method="POST"
                                    style="display: inline; margin: 0;"
                                  >
                                    <button
                                      type="submit"
                                      class="icon-btn icon-btn-delete"
                                      title="Delete job"
                                    >
                                      <DeleteIcon />
                                    </button>
                                  </form>
                                </div>
                              </td>
                            </tr>

                            {/* Expandable File Details Row */}
                            <tr id={`details-${job.id}`} class="hidden details-row">
                              <td colspan="7" style="padding: 14px 20px;">
                                <div class="details-box">
                                  <div class="details-heading">
                                    Detailed File Information
                                  </div>
                                  {job.files_detailed.map((file: Filename) => (
                                    <div class="detail-item">
                                      <span
                                        class="detail-filename"
                                        title={file.file_name}
                                        safe
                                      >
                                        {file.file_name}
                                      </span>
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        class="detail-arrow"
                                      >
                                        <path
                                          fill-rule="evenodd"
                                          d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z"
                                          clip-rule="evenodd"
                                        />
                                      </svg>
                                      <span
                                        class="detail-output"
                                        title={file.output_file_name}
                                        safe
                                      >
                                        {file.output_file_name}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          </>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </article>

              <div class="back-link-wrap">
                <a href={`${WEBROOT}/`}>&larr; กลับไปหน้าแปลงไฟล์</a>
              </div>
            </div>
          </main>
          <script src={`${WEBROOT}/history.js`} defer />
        </>
      </BaseHtml>
    );
  },
  {
    auth: true,
  },
);