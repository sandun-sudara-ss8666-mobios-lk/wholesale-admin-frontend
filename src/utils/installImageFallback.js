const fallback = "/no-image.png";

export function installImageFallback() {
  function replaceImage(img) {
    if (img.getAttribute("src") === fallback && !img.hasAttribute("srcset")) return;
    img.removeAttribute("srcset");
    img.src = fallback;
  }

  function checkImage(img) {
    const missing = !img.getAttribute("src")?.trim() && !img.srcset && !img.currentSrc;
    if (missing || (img.complete && img.naturalWidth === 0)) replaceImage(img);
  }

  function handleError(event) {
    if (event.target instanceof HTMLImageElement) replaceImage(event.target);
  }

  // Images without a source may never dispatch an error.
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "attributes") {
        if (record.target instanceof HTMLImageElement) checkImage(record.target);
        continue;
      }
      for (const node of record.addedNodes) {
        if (node instanceof HTMLImageElement) checkImage(node);
        else if (node instanceof Element) node.querySelectorAll("img").forEach(checkImage);
      }
    }
  });

  document.addEventListener("error", handleError, true);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["src", "srcset"],
  });
  Array.from(document.images).forEach(checkImage);
  return () => {
    observer.disconnect();
    document.removeEventListener("error", handleError, true);
  };
}
