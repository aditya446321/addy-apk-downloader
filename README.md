# Addy Downloads

A mobile-first APK download page. It reads the latest published release from a public GitHub repository and links directly to the APK asset.

## Upload a new app / version

For every app release, create a GitHub Release and attach:

1. Your APK file (for example, `PhotoEditor-v1.2.apk`).
2. The app's icon image, named exactly `app-icon.png` (PNG, JPG, or WebP accepted).

Use the release title as the app's display name and version, for example:

- Release title: `Photo Editor v1.2.0`
- APK asset: `PhotoEditor-v1.2.apk`
- Icon asset: `app-icon.png`

The page reads the release title, shows the APK filename and file size, and displays the attached icon. If no icon is attached, a fallback letter icon is shown.

**Important:** the site reads the latest release in this repository. If you upload a completely different app, publish that app as the latest release and attach its matching icon. Only one APK per release is recommended.

## Configure

In `config.js`:

```js
window.DOWNLOADER_CONFIG = {
  githubOwner: "aditya446321",
  repository: "addy-apk-downloader",
  appName: "Addy Downloads"
};
```

Keep the repository public. Never put passwords or access tokens in frontend files.

## Speed and delivery

The download button links directly to GitHub's release asset URL. The website does not download the APK into JavaScript and re-upload it through another server, avoiding an unnecessary proxy hop. Actual transfer speed still depends on the recipient's internet connection, GitHub/CDN routing, and the APK size; a website cannot guarantee a fixed or unlimited speed.

## Hosting

Deploy the static files on GitHub Pages or Vercel. No build step or backend is required.
