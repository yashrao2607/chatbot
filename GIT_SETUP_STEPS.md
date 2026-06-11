# Git Initialization and Repository Setup Steps

This document outlines the systematic steps performed to initialize the local Git repository, sanitize the code, and push it to the remote GitHub repository.

---

## Steps Performed

### 1. Workspace Inspection and Analysis
* Inspected the project directory (`chatbot/`) to identify files and directories.
* Checked the Git status to confirm if Git was already initialized (it was not).
* Noticed that `node_modules` and `dist` directories were present but the existing `.gitignore` was minimal and did not ignore these directories, or the sensitive `.env` files.

### 2. Configured a Comprehensive `.gitignore`
* Updated the root `.gitignore` to prevent uploading:
  * Dependencies (`node_modules/`, `**/node_modules/`)
  * Build outputs (`dist/`, `**/dist/`)
  * Local environments and credentials (`.env`, `**/ .env`, etc.)
  * Local logs (`*.log`, `logs/`, etc.)
  * Database state files (`db/auth`, `dump/*.gz`)
  * OS metadata (`.DS_Store`, `Thumbs.db`)

### 3. Local Git Initialization
* Initialized a new local Git repository:
  ```bash
  git init
  ```
* Renamed the default branch to `main`:
  ```bash
  git branch -m main
  ```

### 4. Initial Staging and Commit
* Staged all files in the project workspace (excluding those ignored by `.gitignore`):
  ```bash
  git add .
  ```
* Created the initial commit locally:
  ```bash
  git commit -m "initial commit"
  ```

### 5. Configured Remote Origin
* Added the GitHub remote repository URL provided:
  ```bash
  git remote add origin https://github.com/yashrao2607/chatbot.git
  ```

### 6. Resolved GitHub Push Protection Block (Secrets Clean-Up)
* Attempted to push to the remote repository, but GitHub's Push Protection blocked the push because it detected a hardcoded GCP API key inside the project history.
* Tracked down the hardcoded key to 4 files:
  1. `backend/src/services/chatbot.service.ts`
  2. `scratch/analyze_all_images.py`
  3. `scratch/describe_images.py`
  4. `src/services/geminiService.ts`
* Sanitized the files by replacing the hardcoded secret with standard environment variable lookups:
  * **Backend Service**: Configured to read from `process.env.GEMINI_API_KEY || ''`.
  * **Frontend Service**: Configured to read from Vite's `import.meta.env.VITE_GEMINI_API_KEY || ''`.
  * **Python scripts**: Configured to read from `os.environ.get("GEMINI_API_KEY", "")`.

### 7. Rewrote Commit History (Git Amend)
* Because GitHub blocks pushes containing secrets in *any* commit in the push history, staging and making a new commit would not have been enough.
* Staged the sanitized files and amended the initial commit to completely erase the secrets from the commit history:
  ```bash
  git add .
  git commit --amend --no-edit
  ```

### 8. Pushed to Remote
* Executed the push to the remote origin on the `main` branch:
  ```bash
  git push -u origin main
  ```
