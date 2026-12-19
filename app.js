(() => {
  const config = window.DOWNLOADER_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const button = $("downloadButton");
  const apiBase = "https://api.github.com";

  function fail(message) {
    $("appName").textContent = config.appName || "App unavailable";
    $("fileName").textContent = "APK not available";
    $("fileMeta").textContent = "Release could not be loaded";
    $("readyPill").innerHTML = " <i></i> OFFLINE";
    $("readyPill").style.color = "#ff9b9b";
    $("statusText").textContent = message;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "Size unknown";
    const units = ["B", "KB", "MB", "GB"];
    let value = bytes, index = 0;
    while (value >= 1024 && index < units.length - 1) { value /= 1024; index++; }
    return value.toFixed(index ? 1 : 0) + " " + units[index];
  }

  function setAppIcon(url) {
    const img = $("appIcon");
    const fallback = $("iconFallback");
    if (!url) {
      img.hidden = true;
      fallback.hidden = false;
      return;
    }
    img.onload = () => { img.hidden = false; fallback.hidden = true; };
    img.onerror = () => { img.hidden = true; fallback.hidden = false; };
    img.src = url;
  }

  async function loadRelease() {
    const owner = String(config.githubOwner || "").trim();
    const repo = String(config.repository || "").trim();
    if (!owner || !repo || owner.includes("YOUR_") || repo.includes("YOUR_")) {
      fail("Setup required: check githubOwner and repository in config.js.");
      return;
    }

    const endpoint = apiBase + "/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo) + "/releases/latest";
    try {
      const response = await fetch(endpoint, {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-cache"
      });
      if (response.status === 404) throw new Error("No published release found. Publish a GitHub Release with an APK attached.");
      if (response.status === 403) throw new Error("GitHub API limit reached. Try again in a little while.");
      if (!response.ok) throw new Error("GitHub returned HTTP " + response.status + ".");
      const release = await response.json();

      const assets = Array.isArray(release.assets) ? release.assets : [];
      const apks = assets.filter(a => a.name && a.name.toLowerCase().endsWith(".apk") && a.browser_download_url);
      if (!apks.length) throw new Error("This release has no APK file attached.");

      // A release should contain one APK. If there are several, choose the largest
      // only as a fallback and show its exact filename so the user can identify it.
      const apk = apks.length === 1 ? apks[0] : apks.slice().sort((a,b) => (b.size || 0) - (a.size || 0))[0];
      const icon = assets.find(a => /^(app-icon|icon)\.(png|webp|jpg|jpeg)$/i.test(a.name) && a.browser_download_url);
      const releaseTitle = (release.name || "").trim();
      const appTitle = releaseTitle.replace(/\s+v?\d+(?:\.\d+){0,3}$/i, "").trim() || releaseTitle || config.appName || "Android App";

      $("appName").textContent = appTitle;
      $("releaseName").textContent = (release.tag_name || "Latest release") + (release.published_at ? " · " + new Date(release.published_at).toLocaleDateString() : "");
      $("fileName").textContent = apk.name;
      $("fileMeta").textContent = "GitHub release asset";
      $("fileSize").textContent = formatBytes(apk.size);
      $("readyPill").innerHTML = "<i></i> READY";
      $("readyPill").style.color = "#8ce8c3";
      setAppIcon(icon ? icon.browser_download_url : null);

      $("releaseLink").href = release.html_url;
      button.href = apk.browser_download_url;
      button.setAttribute("download", apk.name);
      button.classList.remove("disabled");
      button.removeAttribute("aria-disabled");
      $("statusText").textContent = apks.length > 1
        ? "Multiple APKs found — selected " + apk.name + "."
        : "Verified release asset is ready. Tap to download.";
    } catch (error) {
      fail(error.message || "Could not load the release. Check your internet connection.");
    }
  }

  loadRelease();
})();
