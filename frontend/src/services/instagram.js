export const getInstagramProfileUrl = (account) => {
  const username = String(account?.instagram_handle || "")
    .trim()
    .replace(/^@/, "")
    .replace(/^\/+|\/+$/g, "");

  return username
    ? `https://www.instagram.com/${encodeURIComponent(username)}/`
    : "";
};
