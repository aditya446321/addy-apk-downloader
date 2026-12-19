(() => {
  const config = window.DOWNLOADER_CONFIG || {};
  const $ = id => document.getElementById(id);
  const button = $("downloadButton");

  function fail(message) {
    $("appName").textContent = config.appName || "App unavailable";
    $("fileName").textContent = "APK not available";
    $("fileMeta").textContent = "Release could not be loaded";
    $("readyPill").textContent = "UNAVAILABLE";
    $("statusText").textContent = message;
  }
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "Size unknown";
    const units = ["B","KB","MB","GB"]; let n=bytes,i=0;
    while(n>=1024&&i<units.length-1){n/=1024;i++;}
    return n.toFixed(i?1:0)+" "+units[i];
  }
  function showIcon(assetUrl) {
    const img=$("appIcon"), fallback=$("iconFallback");
    if(!assetUrl){img.hidden=true;fallback.hidden=false;return;}
    img.onload=()=>{img.hidden=false;fallback.hidden=true;};
    img.onerror=()=>{img.hidden=true;fallback.hidden=false;};
    img.src=assetUrl;
  }
  async function loadRelease(){
    const owner=String(config.githubOwner||"").trim(),repo=String(config.repository||"").trim();
    if(!owner||!repo||owner.includes("YOUR_")||repo.includes("YOUR_")){fail("Check the GitHub owner and repository in config.js.");return;}
    try{
      const url="https://api.github.com/repos/"+encodeURIComponent(owner)+"/"+encodeURIComponent(repo)+"/releases/latest";
      const response=await fetch(url,{headers:{Accept:"application/vnd.github+json"},cache:"no-cache"});
      if(response.status===404)throw Error("No published release found. Publish a release with an APK attached.");
      if(response.status===403)throw Error("GitHub API limit reached. Please retry later.");
      if(!response.ok)throw Error("GitHub returned HTTP "+response.status+".");
      const release=await response.json(),assets=Array.isArray(release.assets)?release.assets:[];
      const apks=assets.filter(a=>a.name&&/\.apk$/i.test(a.name)&&a.browser_download_url);
      if(!apks.length)throw Error("No APK attached to the latest release.");
      const apk=apks.length===1?apks[0]:apks.slice().sort((a,b)=>(b.size||0)-(a.size||0))[0];
      const images=assets.filter(a=>a.browser_download_url&&/\.(png|jpe?g|webp)$/i.test(a.name||""));
      const icon=images.find(a=>/^(app-icon|icon|logo)\.(png|jpe?g|webp)$/i.test(a.name))||images[0]||null;
      const title=(release.name||"").trim()||config.appName||"Android App";
      $("appName").textContent=title.replace(/\s+v?\d+(?:\.\d+){0,3}$/i,"").trim()||title;
      $("releaseName").textContent=(release.tag_name||"Latest version")+(release.published_at?" · "+new Date(release.published_at).toLocaleDateString():"");
      $("fileName").textContent=apk.name;$("fileMeta").textContent="GitHub release asset";$("fileSize").textContent=formatBytes(apk.size);
      $("readyPill").textContent="READY";showIcon(icon?icon.browser_download_url:null);
      $("releaseLink").href=release.html_url;button.href=apk.browser_download_url;button.setAttribute("download",apk.name);
      button.classList.remove("disabled");button.removeAttribute("aria-disabled");
      $("statusText").textContent=apks.length>1?"Multiple APKs found — selected "+apk.name+".":"Your APK is ready. Tap to download.";
    }catch(error){fail(error.message||"Could not load the latest release.");}
  }
  loadRelease();
})();
