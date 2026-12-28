import { Elysia } from "elysia";

import { BaseHtml } from "../components/base";
import { Header } from "../components/header";
import db from "../db/db";
import { Filename, Jobs } from "../db/types";
import { buildDownloadUrl } from "../helpers/buildDownloadUrl";
import { ALLOW_UNAUTHENTICATED, BRANDING, WEBROOT } from "../helpers/env";
import { DeleteIcon } from "../icons/delete";
import { DownloadIcon } from "../icons/download";
import { EyeIcon } from "../icons/eye";
import { userService } from "./user";

function getFileStatusClass(status: string) {
  const s = (status || "").toLowerCase();
  if (s.includes("done") || s.includes("completed") || s.includes("success")) {
    return "status-badge status-success";
  }
  if (s.includes("fail") || s.includes("error") || s.includes("not supported")) {
    return "status-badge status-error";
  }
  return "status-badge status-pending";
}

function ResultsArticle({
  job,
  files,
  outputPath,
}: {
  job: Jobs;
  files: Filename[];
  outputPath: string;
}) {
  const isCompleted =
    job.status === "completed" || (job.status !== "pending" && files.length >= job.num_files);
  const progressMax = Math.max(job.num_files, files.length);
  const pendingStyle = isCompleted ? "" : "pointer-events: none;";
  const pendingAttrs = isCompleted ? "" : { disabled: true, "aria-busy": "true" };

  return (
    <article class="results-card">
      <div class="results-top-bar">
        <div>
          <h1 class="results-card-title">Results</h1>
          <p class="results-card-subtitle">
            {isCompleted
              ? `แปลงไฟล์เสร็จสิ้น (${files.length} ไฟล์)`
              : `กำลังแปลงไฟล์... (${files.length} / ${progressMax})`}
          </p>
        </div>

        <div class="results-actions-bar">
          <div class="results-actions-bar">
          <a href={`${WEBROOT}/`} class="res-btn res-btn-secondary">
            <span>&larr; กลับหน้าหลัก</span>
          </a>
          <form action={`${WEBROOT}/delete/${job.id}`} method="POST" style="margin: 0;">
            {/* ปุ่ม Delete เดิม */}
          </form>
          {/* ปุ่ม Tar และ All เดิม */}
        </div>
          <form action={`${WEBROOT}/delete/${job.id}`} method="POST" style="margin: 0;">
            <button
              type="submit"
              style={pendingStyle}
              class="res-btn res-btn-danger"
              {...pendingAttrs}
            >
              <DeleteIcon /> <span>Delete</span>
            </button>
          </form>
          <a
            style={pendingStyle}
            href={`${WEBROOT}/archive/${job.id}`}
            download={`converted_files_${job.id}.tar`}
            class="res-btn res-btn-secondary"
            {...pendingAttrs}
          >
            <DownloadIcon /> <span>Tar</span>
          </a>
          <button
            class="res-btn res-btn-primary"
            data-action="download-all"
            style={pendingStyle}
            {...pendingAttrs}
          >
            <DownloadIcon /> <span>All</span>
          </button>
        </div>
      </div>

      <progress
        max={progressMax}
        {...(isCompleted ? { value: progressMax } : "")}
        class="results-progress"
      />

      <div class="results-table-wrap">
        <table class="results-table">
          <thead>
            <tr>
              <th>Converted File Name</th>
              <th>Status</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => {
              const conversionFailed = ["Failed, check logs", "File type not supported"].includes(
                file.status,
              );

              return (
                <tr>
                  <td safe class="file-name-cell" title={file.output_file_name}>
                    {file.output_file_name}
                  </td>
                  <td>
                    <span class={getFileStatusClass(file.status)} safe>
                      {file.status}
                    </span>
                  </td>
                  <td>
                    <div class="row-actions">
                      {conversionFailed ? (
                        <span class="unavailable-text">Unavailable</span>
                      ) : (
                        <>
                          <a
                            class="icon-btn icon-btn-view"
                            href={buildDownloadUrl(WEBROOT, outputPath, file.output_file_name)}
                            title="View file"
                          >
                            <EyeIcon />
                          </a>
                          <a
                            class="icon-btn icon-btn-download"
                            href={buildDownloadUrl(WEBROOT, outputPath, file.output_file_name)}
                            download={file.output_file_name}
                            title="Download file"
                          >
                            <DownloadIcon />
                          </a>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}

const resultsStyles = `
  .results-page-wrapper {
    flex: 1;
    background-color: #eef0f3;
    padding: 32px 16px 80px;
    min-height: calc(100vh - 140px);
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .results-container {
    width: 100%;
    max-width: 820px;
    margin: 0 auto;
  }
  .results-card {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 24px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
  }
  .results-top-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 18px;
  }
  .results-card-title {
    font-size: 24px;
    font-weight: 700;
    color: #111827;
    margin: 0 0 4px;
  }
  .results-card-subtitle {
    font-size: 13px;
    color: #6b7280;
    margin: 0;
  }
  .results-actions-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .res-btn {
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
  .res-btn svg {
    width: 16px;
    height: 16px;
  }
  .res-btn:disabled,
  .res-btn[aria-busy="true"] {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .res-btn-primary {
    background-color: #2563eb;
    color: #ffffff;
  }
  .res-btn-primary:hover:not(:disabled) {
    background-color: #1d4ed8;
  }
  .res-btn-secondary {
    background-color: #f3f4f6;
    color: #1f2937;
    border-color: #d1d5db;
  }
  .res-btn-secondary:hover:not(:disabled) {
    background-color: #e5e7eb;
  }
  .res-btn-danger {
    background-color: #ffffff;
    color: #dc2626;
    border-color: #fecaca;
  }
  .res-btn-danger:hover:not(:disabled) {
    background-color: #fef2f2;
    border-color: #fca5a5;
  }
  .results-progress {
    width: 100%;
    height: 8px;
    appearance: none;
    -webkit-appearance: none;
    border: none;
    border-radius: 999px;
    overflow: hidden;
    background-color: #e5e7eb;
    margin-bottom: 20px;
  }
  .results-progress::-webkit-progress-bar {
    background-color: #e5e7eb;
    border-radius: 999px;
  }
  .results-progress::-webkit-progress-value {
    background-color: #2563eb;
    border-radius: 999px;
    transition: width 0.3s ease;
  }
  .results-progress::-moz-progress-bar {
    background-color: #2563eb;
    border-radius: 999px;
  }
  .results-table-wrap {
    overflow-x: auto;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
  }
  .results-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 14px;
  }
  .results-table thead {
    background-color: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
  }
  .results-table th {
    padding: 12px 16px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b7280;
  }
  .results-table td {
    padding: 14px 16px;
    color: #1f2937;
    border-bottom: 1px solid #f3f4f6;
    vertical-align: middle;
  }
  .results-table tbody tr:last-child td {
    border-bottom: none;
  }
  .results-table tbody tr:hover {
    background-color: #f8fafc;
  }
  .file-name-cell {
    max-width: 340px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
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
  .icon-btn-download {
    color: #059669;
  }
  .icon-btn-download:hover {
    background-color: #ecfdf5;
    border-color: #a7f3d0;
  }
  .unavailable-text {
    font-size: 13px;
    color: #9ca3af;
  }
  .back-link-wrap {
    margin-top: 16px;
    display: flex;
    justify-content: space-between;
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

export const results = new Elysia()
  .use(userService)
  .get(
    "/results/:jobId",
    async ({ params, set, cookie: { job_id }, user }) => {
      if (job_id?.value) {
        // Clear the job_id cookie since we are viewing the results
        job_id.remove();
      }

      const job = db
        .query("SELECT * FROM jobs WHERE user_id = ? AND id = ?")
        .as(Jobs)
        .get(user.id, params.jobId);

      if (!job) {
        set.status = 404;
        return {
          message: "Job not found.",
        };
      }

      const outputPath = `${user.id}/${params.jobId}/`;

      const files = db
        .query("SELECT * FROM file_names WHERE job_id = ?")
        .as(Filename)
        .all(params.jobId);

      return (
        <BaseHtml webroot={WEBROOT} title="ConvertX | Result">
          <>
            <Header
              webroot={WEBROOT}
              allowUnauthenticated={ALLOW_UNAUTHENTICATED}
              loggedIn
              branding={BRANDING}
            />
            <style>{resultsStyles}</style>
            <main class="results-page-wrapper">
              <div class="results-container">
                <ResultsArticle job={job} files={files} outputPath={outputPath} />
                <div class="back-link-wrap">
                  <a href={`${WEBROOT}/`}>&larr; กลับไปแปลงไฟล์ใหม่</a>
                  <a href={`${WEBROOT}/history`}>ดูประวัติทั้งหมด &rarr;</a>
                </div>
              </div>
            </main>
            <script src={`${WEBROOT}/results.js`} defer />
          </>
        </BaseHtml>
      );
    },
    { auth: true },
  )
  .post(
    "/progress/:jobId",
    async ({ set, params, cookie: { job_id }, user }) => {
      if (job_id?.value) {
        // Clear the job_id cookie since we are viewing the results
        job_id.remove();
      }

      const job = db
        .query("SELECT * FROM jobs WHERE user_id = ? AND id = ?")
        .as(Jobs)
        .get(user.id, params.jobId);

      if (!job) {
        set.status = 404;
        return {
          message: "Job not found.",
        };
      }

      const outputPath = `${user.id}/${params.jobId}/`;

      const files = db
        .query("SELECT * FROM file_names WHERE job_id = ?")
        .as(Filename)
        .all(params.jobId);

      return <ResultsArticle job={job} files={files} outputPath={outputPath} />;
    },
    { auth: true },
  );