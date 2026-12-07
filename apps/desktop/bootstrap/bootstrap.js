(() => {
  const headline = document.getElementById("headline");
  const message = document.getElementById("message");
  const progress = document.getElementById("progress");
  const errorPanel = document.getElementById("error");
  const logPath = document.getElementById("log-path");
  const retry = document.getElementById("retry");
  const api = window.__TAURI__?.core;

  function showError(status, details) {
    headline.textContent = "无法连接本机资料库";
    message.textContent = details || "检查日志后重试。现有资料不会因此被删除。";
    progress.hidden = true;
    errorPanel.hidden = false;
    logPath.textContent = status?.logPath || "日志路径不可用";
    retry.disabled = false;
  }

  async function poll() {
    if (!api?.invoke) {
      showError(null, "桌面桥接尚未就绪。请关闭应用并重新打开。");
      return;
    }
    try {
      const status = await api.invoke("bridge_status");
      if (status.url) {
        window.location.replace(status.url);
        return;
      }
      if (status.error) {
        showError(status, status.error);
        return;
      }
    } catch (error) {
      showError(null, "读取启动状态失败。请关闭应用并重新打开。");
      return;
    }
    window.setTimeout(poll, 180);
  }

  retry.addEventListener("click", async () => {
    retry.disabled = true;
    errorPanel.hidden = true;
    progress.hidden = false;
    headline.textContent = "正在重试连接";
    message.textContent = "正在重新启动本机资料服务。";
    try {
      await api.invoke("restart_bridge");
      window.setTimeout(poll, 160);
    } catch (error) {
      showError(null, "重试没有启动。关闭应用后再打开一次。");
    }
  });

  poll();
})();
