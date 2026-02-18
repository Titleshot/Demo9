# How to Put the Easy Play Prototype on GitHub Pages

Follow these steps to share your website prototype with anyone via a link (like `https://yourusername.github.io/lotus_project/`).

**Note:** The `docs` folder now matches the current project_black design. Run `.\copy-assets.ps1` from the `docs` folder before pushing.

**To save space (~45 MB):** Use `.\copy-assets.ps1 -NoVideos` to skip videos. The site will show a gradient fallback when videos are missing.

**To compress videos:** Install [ffmpeg](https://ffmpeg.org), then run `.\compress-assets.ps1` to reduce video file sizes.

---

## Step 1: Create a GitHub Account

1. Go to [github.com](https://github.com)
2. Click **Sign up**
3. Enter your email, password, and username
4. Verify your email

---

## Step 2: Create a New Repository

1. Click the **+** icon (top right) → **New repository**
2. **Repository name:** `lotus_project` (or any name you like)
3. **Description:** (optional) e.g. "Easy Play — Sweepstakes Platform"
4. Choose **Public**
5. **Do NOT** check "Add a README file"
6. Click **Create repository**

---

## Step 3: Upload Your Project to GitHub

### Option A: Using GitHub Website (easiest for beginners)

1. On your new repo page, click **"uploading an existing file"**
2. Open your project folder: `C:\xampp\htdocs\lotus_project`
3. **Drag and drop** the entire folder contents into the upload area  
   - Or click **"choose your files"** and select all files
4. **Important:** Make sure the `docs` folder (with index.html, player-login.html, etc.) is included
5. In the commit message box, type: `Initial commit`
6. Click **Commit changes**

### Option B: Using Git (if you have it installed)

1. **Sync assets first** (from the `docs` folder):
   ```
   cd C:\xampp\htdocs\lotus_project\docs
   .\copy-assets.ps1
   cd ..
   ```

2. Open **Command Prompt** or **PowerShell** and go to your project folder:
   ```
   cd C:\xampp\htdocs\lotus_project
   ```

3. Run these commands (replace `YOUR_USERNAME` with your GitHub username):

   ```
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/lotus_project.git
   git push -u origin main
   ```

   **Note:** `db.php` and `config.php` are in `.gitignore` (sensitive). Use `db.example.php` and `config.example.php` as templates when deploying elsewhere.

---

## Step 4: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** (top menu)
3. In the left sidebar, click **Pages**
4. Under **"Build and deployment"**:
   - **Source:** Deploy from a branch
   - **Branch:** `main`
   - **Folder:** `/docs`
5. Click **Save**

---

## Step 5: Wait and Get Your Link

1. Wait 1–2 minutes for GitHub to build your site
2. Refresh the **Pages** settings page
3. You’ll see a message like: **"Your site is live at https://yourusername.github.io/lotus_project/"**
4. Click that link to open your prototype

---

## Step 6: Share the Link

Share this URL with anyone:

```
https://YOUR_USERNAME.github.io/lotus_project/
```

Example: If your username is `johndoe`, the link is:
```
https://johndoe.github.io/lotus_project/
```

---

## Matching the PHP Design (Images & Videos)

To make the demo look exactly like the PHP site:

1. Add game images to `assets/games/` (see `assets/games/README.md` for the list)
2. Add hero videos `demo.mp4` and `demo2.mp4` to `assets/games/` for the homepage slider
3. Run the copy script from the `docs` folder:
   ```
   .\copy-assets.ps1
   ```
   This copies everything from `assets/games/` into `docs/assets/games/`.

## Video Not Showing on GitHub Pages?

If the hero video doesn't appear after uploading:

1. **Add video files** — Place `demo.mp4` and `demo2.mp4` in `docs/assets/games/` and commit them. The page uses a fallback sample if your files are missing.
2. **File size** — GitHub limits files to **100 MB**. Keep videos under ~25 MB for reliable uploads.
3. **Don't use Git LFS** — Videos stored with Git LFS won't play on GitHub Pages. Use regular git add/commit.
4. **Codec** — Use MP4 with H.264 video and AAC audio for best browser support.

---

## What to Check

| Page | URL |
|------|-----|
| Home | `.../lotus_project/` or `.../lotus_project/index.html` |
| Player Login | `.../lotus_project/player-login.html` |
| Player Dashboard (My Games) | `.../lotus_project/player-dashboard.html` |
| Register | `.../lotus_project/register.html` |
| Game Detail | `.../lotus_project/game-detail.html` |

**Flow:** Home → Player Login → Player Dashboard (same as PHP: home → player_login → my_games). No Agent Portal.

---

## Troubleshooting

**"404 - File not found"**
- Make sure the `docs` folder is in your repo
- Make sure `docs/index.html` exists
- Check that GitHub Pages is set to the `/docs` folder

**Styles or links not working**
- All links in the prototype use relative paths (e.g. `player-login.html`)
- They should work as long as all files are in the `docs` folder

**Changes not showing**
- After editing files, commit and push again
- GitHub Pages may take 1–2 minutes to update

---

## Summary

1. Create GitHub account  
2. Create new repository  
3. Upload project (including `docs` folder)  
4. Settings → Pages → Source: `main` branch, `/docs` folder  
5. Save and wait  
6. Share: `https://YOUR_USERNAME.github.io/lotus_project/`
