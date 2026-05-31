export function isAuthConfigured() {
  return Boolean(
    process.env.AUTH_SECRET &&
      process.env.AUTH_GITHUB_ID &&
      process.env.AUTH_GITHUB_SECRET,
  );
}

export async function getOptionalSession() {
  if (!isAuthConfigured()) return null;

  const { auth } = await import("@/lib/auth");
  return auth();
}
