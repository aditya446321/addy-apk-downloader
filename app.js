(() => {
  const config = window.DOWNLOADER_CONFIG || {};
  const $ = id => document.getElementById(id);
  const button = $("downloadButton");

  function fail(message) {
    $("appName").textContent = config.appName || "App unavailable";
    $("releaseName").textContent = "";
    $("fileName").textContent = "APK not available";
    $("fileMeta").textContent = "";
    $("fileSize").textContent = "";
    $("statusText").textContent = message;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "Size unknown";
    const units = ["B", "KB", "MB", "GB"];
    let value = bytes, unit = 0;
    while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
    return value.toFixed(unit ? 1 : 0) + " " + units[unit];
  }

  function showIcon(url) {
    const img = $("appIcon"), fallback = $("iconFallback");
    if (!url) return;
    img.onload = () => { img.hidden = false; fallback.hidden = true; };
    img.onerror = () => { img.hidden = true; fallback.hidden = false; };
    img.src = url;
  }

  async function loadRelease() {
    const owner = String(config.githubOwner || "").trim();
    const repo = String(config.repository || "").trim();
    if (!owner || !repo) { fail("Download details are not configured."); return; }

    try {
      const endpoint = "https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo) + "/releases/latest";
      const response = await fetch(endpoint, { headers: { Accept: "application/vnd.github+json" }, cache: "no-cache" });
      if (response.status === 404) throw new Error("APK release not found. Please try again later.");
      if (response.status === 403) throw new Error("Downloads are temporarily unavailable. Please try again later.");
      if (!response.ok) throw new Error("Could not load the APK. Please try again later.");

      const release = await response.json();
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const apks = assets.filter(asset => asset.name && /\.apk$/i.test(asset.name) && asset.browser_download_url);
      if (!apks.length) throw new Error("APK file is not available right now.");

      const apk = apks.length === 1 ? apks[0] : apks.sort((a, b) => (b.size || 0) - (a.size || 0))[0];
      const images = assets.filter(asset => asset.browser_download_url && /\.(png|jpe?g|webp)$/i.test(asset.name || ""));
      const icon = images.find(asset => /^(app-icon|icon|logo)\.(png|jpe?g|webp)$/i.test(asset.name)) || images[0];

      const title = (release.name || config.appName || "Android App").trim();
      $("appName").textContent = title.replace(/\s+v?\d+(?:\.\d+){0,3}$/i, "").trim() || title;
      $("releaseName").textContent = release.tag_name || "Latest version";
      $("fileName").textContent = apk.name;
      $("fileMeta").textContent = "APK file";
      $("fileSize").textContent = formatBytes(apk.size);
      showIcon(icon ? icon.browser_download_url : null);

      button.href = apk.browser_download_url;
      button.setAttribute("download", apk.name);
      button.classList.remove("disabled");
      button.removeAttribute("aria-disabled");
      $("statusText").textContent = "";
    } catch (error) {
      fail(error.message || "Could not load the APK. Please try again later.");
    }
  }

  loadRelease();
})();