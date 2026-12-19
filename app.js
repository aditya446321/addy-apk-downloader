(() => {
  const config = window.DOWNLOADER_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const status = $("statusText");
  const button = $("downloadButton");

  $("appName").textContent = config.appName || "Your App";

  function fail(message) {
    $("fileName").textContent = "APK not available";
    $("fileMeta").textContent = "Release could not be loaded";
    $("fileCheck").textContent = "—";
    status.textContent = message;
  }

  async function loadRelease() {
    const owner = (config.githubOwner || "").trim();
    const repo = (config.repository || "").trim();

    if (!owner || !repo || owner.includes("YOUR_") || repo.includes("YOUR_")) {
      fail("Setup required: edit githubOwner and repository in config.js.");
      return;
    }

    const api = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases/latest`;

    try {
      const response = await fetch(api, {
        headers: { "Accept": "application/vnd.github+json" }
      });

      if (response.status === 404) throw new Error("No public repository or published release was found. Check config.js and publish a GitHub Release.");
      if (response.status === 403) throw new Error("GitHub API rate limit reached. Please try again later.");
      if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}.`);

      const release = await response.json();
      const assets = (release.assets || []).filter(asset =>
        asset.name.toLowerCase().endsWith(".apk") && asset.browser_download_url
      );

      if (!assets.length) throw new Error("The latest release has no APK asset. Upload an .apk file to GitHub Releases.");

      // For a single-APK downloader, use the first APK asset in the latest release.
      const apk = assets[0];
      const size = formatBytes(apk.size || 0);

      $("releaseName").textContent = release.name || release.tag_name || "Latest version";
      $("fileName").textContent = apk.name;
      $("fileMeta").textContent = `${size} • ${release.tag_name || "Latest release"}`;
      $("fileCheck").textContent = "READY";
      $("releaseLink").href = release.html_url;
      button.href = apk.browser_download_url;
      button.setAttribute("download", apk.name);
      button.classList.remove("disabled");
      button.removeAttribute("aria-disabled");
      status.textContent = "Your APK is ready to download.";
    } catch (error) {
      fail(error.message || "Could not load the release. Check your internet connection.");
    }
  }

  function formatBytes(bytes) {
    if (!bytes) return "Size unavailable";
    const units = ["B", "KB", "MB", "GB"];
    let value = bytes, index = 0;
    while (value >= 1024 && index < units.length - 1) {
      value /= 1024;
      index++;
    }
    return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
  }

  loadRelease();
})();
