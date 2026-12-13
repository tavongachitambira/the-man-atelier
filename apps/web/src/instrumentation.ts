// Runs once when a server instance starts. Validating the environment here makes the app refuse to start
// with a missing or malformed configuration instead of failing on the first request.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { getServerEnv } = await import('@/modules/platform');
    getServerEnv();
  }
}
