export function usesMobileLayout(nav, coarsePointer) {
  const ua = nav.userAgent || "";
  const platform = nav.userAgentData?.platform || nav.platform || "";

  // A touchscreen is an input option on Windows, not a reason to lock portrait.
  if (/^Win/i.test(platform) || /Windows NT/i.test(ua)) return false;
  if (/Android|iPhone|iPad|iPod/i.test(ua) || /^(Android|iOS)$/i.test(platform)) return true;
  // iPadOS can identify itself as a Mac when requesting desktop sites.
  if (/^Mac/i.test(platform) && nav.maxTouchPoints > 1) return true;
  return nav.userAgentData?.mobile === true || coarsePointer;
}
