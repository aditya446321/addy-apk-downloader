# APK Downloader

A minimal, mobile-friendly, single-APK download page. It reads the latest **public GitHub Release** and displays the first `.apk` asset attached to it.

## 1. Upload your APK to GitHub Releases

1. Open your public GitHub repository.
2. Open **Releases** (or visit `https://github.com/USERNAME/REPOSITORY/releases`).
3. Choose **Draft a new release**.
4. Enter a tag such as `v1.0.0`.
5. Attach your APK file (for example `MyApp.apk`).
6. Publish the release.

Important: upload the APK as a **Release asset**, not just as a file in the repository source-code page. The downloader uses the latest published release.

## 2. Configure the downloader

Open `config.js` and replace:

```js
window.DOWNLOADER_CONFIG = {
  githubOwner: "YOUR_GITHUB_USERNAME",
  repository: "YOUR_REPOSITORY_NAME",
  appName: "My Android App"
};
```

For example, if your repository URL is `https://github.com/addychauhan/my-apk`, use:

```js
githubOwner: "addychauhan",
repository: "my-apk",
```

Keep the repository public. Do not put GitHub passwords, personal access tokens, or other secrets in `config.js`.

## 3. Publish the website

### Option A — GitHub Pages (free)

1. Put `index.html`, `style.css`, `config.js`, and `app.js` in the repository root (or a separate public website repository).
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Open the Pages URL GitHub displays.

### Option B — Vercel

1. Import the public repository into Vercel.
2. Use the default static deployment settings; no build command is required.
3. Deploy and open the generated website URL.

## 4. Updating the APK

Publish a new GitHub Release with a newer version tag and attach the new APK. The page automatically reads the latest release next time it is opened.

## Notes

- This is a static website; no server or database is needed.
- The page uses GitHub's public Releases API. GitHub's unauthenticated API has rate limits.
- If multiple APKs are attached to the latest release, the page downloads the first APK returned by GitHub. Keep exactly one APK asset in each release for predictable single-file behavior.
- Direct download behavior can vary by browser. Some browsers may open a confirmation or download prompt.
- Android may require the recipient to review the system's install-from-this-source setting before installing an APK. The page does not bypass Android security.
- Share the APK only if you have permission to distribute it. Test the APK and verify its SHA-256 checksum before sharing when possible.
