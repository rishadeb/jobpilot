import type { ChangeEvent, DragEvent } from "react";

type ResumePanelProps = {
  hasResume: boolean;
  fileName: string;
  status: "idle" | "uploading" | "success" | "error";
  message: string;
  onFileSelect: (file: File) => Promise<void>;
  extractStatus: "idle" | "extracting" | "success" | "error";
  extractMessage: string;
  onExtract: () => Promise<void>;
  generateStatus: "idle" | "generating" | "success" | "error";
  generateMessage: string;
  onGenerate: () => Promise<void>;
};

export function ResumePanel({
  hasResume,
  fileName,
  status,
  message,
  onFileSelect,
  extractStatus,
  extractMessage,
  onExtract,
  generateStatus,
  generateMessage,
  onGenerate,
}: ResumePanelProps) {
  async function selectFile(file: File | undefined): Promise<void> {
    if (file) {
      await onFileSelect(file);
    }
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    await selectFile(event.target.files?.[0]);
    event.target.value = "";
  }

  async function handleDrop(
    event: DragEvent<HTMLLabelElement>,
  ): Promise<void> {
    event.preventDefault();
    await selectFile(event.dataTransfer.files[0]);
  }

  const isUploading = status === "uploading";

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Resume</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Upload an existing resume to auto-fill the profile, or generate a new
          tailored one from your details below.
        </p>
      </div>

      <label
        className={`mt-6 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed bg-surface-secondary px-6 py-10 text-center transition-colors ${
          isUploading
            ? "cursor-wait border-accent"
            : "cursor-pointer border-border-muted hover:border-accent"
        }`}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          disabled={isUploading}
          onChange={handleFileChange}
        />
        <div className="flex size-12 items-center justify-center rounded-full border border-border bg-surface text-accent shadow-sm">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M12 16V6" />
            <path d="m8 10 4-4 4 4" />
            <path d="M6 18.5a4.5 4.5 0 0 1-.5-8.97A6.5 6.5 0 0 1 18 11.5h.5a3.5 3.5 0 0 1 .5 6.96" />
          </svg>
        </div>
        <p className="mt-5 text-base font-semibold text-text-primary">
          Click to upload or drag and drop
        </p>
        <p className="mt-1 text-sm text-text-secondary">
          {fileName
            ? fileName
            : hasResume
              ? "A resume is already saved. Select a PDF to replace it."
              : "PDF formatting only. Maximum file size 5MB."}
        </p>
        <span className="mt-6 rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary shadow-sm transition-colors hover:border-accent hover:bg-surface-secondary">
          {isUploading ? "Uploading..." : "Select Resume"}
        </span>
      </label>

      {message ? (
        <div
          role="status"
          className={`mt-4 rounded-md px-3 py-2 text-sm ${
            status === "success"
              ? "bg-success-lightest text-success-dark"
              : status === "error"
                ? "bg-error-light text-error-dark"
                : "bg-accent-muted text-accent"
          }`}
        >
          {message}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-text-secondary">
            Need a fresh document based on the fields below?
          </p>
          {hasResume ? (
            <a
              href="/api/resume/preview"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex text-sm font-medium text-accent transition-colors hover:text-accent-dark"
            >
              Preview uploaded resume
            </a>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          {hasResume ? (
            <a
              href="/api/resume/preview?download=1"
              className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-secondary"
            >
              Download Resume
            </a>
          ) : null}
          {hasResume ? (
            <button
              type="button"
              disabled={extractStatus === "extracting"}
              onClick={onExtract}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
              </svg>
              {extractStatus === "extracting"
                ? "Extracting..."
                : "Extract from Resume"}
            </button>
          ) : null}
          <button
            type="button"
            disabled={generateStatus === "generating"}
            onClick={onGenerate}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M7 3h7l4 4v14H7z" />
              <path d="M14 3v5h5M10 13h5M10 17h5" />
            </svg>
            {generateStatus === "generating"
              ? "Generating..."
              : "Generate Resume from Profile"}
          </button>
        </div>
      </div>

      {extractMessage ? (
        <div
          role="status"
          className={`mt-4 rounded-md px-3 py-2 text-sm ${
            extractStatus === "success"
              ? "bg-success-lightest text-success-dark"
              : extractStatus === "error"
                ? "bg-error-light text-error-dark"
                : "bg-accent-muted text-accent"
          }`}
        >
          {extractMessage}
        </div>
      ) : null}

      {generateMessage ? (
        <div
          role="status"
          className={`mt-4 rounded-md px-3 py-2 text-sm ${
            generateStatus === "success"
              ? "bg-success-lightest text-success-dark"
              : generateStatus === "error"
                ? "bg-error-light text-error-dark"
                : "bg-accent-muted text-accent"
          }`}
        >
          {generateMessage}
        </div>
      ) : null}
    </section>
  );
}
