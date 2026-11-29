import { afterEach, describe, expect, it, vi } from 'vitest';

async function getContentSecurityPolicy(): Promise<string> {
  vi.resetModules();
  const { default: config } = await import('../../next.config');
  const headers = await config.headers?.();
  const policy = headers?.[0]?.headers.find((header) => header.key === 'Content-Security-Policy');
  return policy?.value ?? '';
}

async function getNextConfig() {
  vi.resetModules();
  const { default: config } = await import('../../next.config');
  return config;
}

describe('Next.js runtime configuration', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('allows Next.js development scripts without weakening production', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_USE_FIREBASE_EMULATORS', 'false');

    const policy = await getContentSecurityPolicy();

    expect(policy).toContain("'unsafe-eval'");
    expect(policy).toContain("'unsafe-inline'");
  });

  it('keeps unsafe script sources disabled in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_USE_FIREBASE_EMULATORS', 'false');

    const policy = await getContentSecurityPolicy();

    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).not.toContain("'unsafe-inline'");
  });

  it('allows local Firebase emulator connections only when emulator mode is enabled', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_USE_FIREBASE_EMULATORS', 'true');
    vi.stubEnv('NEXT_PUBLIC_FIREBASE_EMULATOR_HOST', '127.0.0.1');

    const policy = await getContentSecurityPolicy();

    expect(policy).toContain('http://127.0.0.1:9099');
    expect(policy).toContain('http://127.0.0.1:8080');
    expect(policy).toContain('http://127.0.0.1:9199');
  });

  it('does not allow local emulator connections when emulator mode is disabled', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_USE_FIREBASE_EMULATORS', 'false');

    const policy = await getContentSecurityPolicy();

    expect(policy).not.toContain('http://127.0.0.1:9099');
    expect(policy).not.toContain('http://127.0.0.1:8080');
    expect(policy).not.toContain('http://127.0.0.1:9199');
  });

  it('uses an isolated build directory for each E2E run', async () => {
    vi.stubEnv('ORIGEN_E2E_RUN_ID', '0123456789abcdef');

    const config = await getNextConfig();

    expect(config.distDir).toBe('.next-e2e-0123456789abcdef');
  });

  it('uses the standard build directory when the E2E run ID is invalid', async () => {
    vi.stubEnv('ORIGEN_E2E_RUN_ID', '../../outside');

    const config = await getNextConfig();

    expect(config.distDir).toBe('.next');
  });

  it('uses the per-run temporary TypeScript config during E2E', async () => {
    vi.stubEnv('ORIGEN_E2E_TSCONFIG_PATH', '.tsconfig.e2e-0123456789abcdef.json');

    const config = await getNextConfig();

    expect(config.typescript?.tsconfigPath).toBe('.tsconfig.e2e-0123456789abcdef.json');
  });

  it('uses the standalone output only for non-E2E builds', async () => {
    vi.stubEnv('ORIGEN_E2E_RUN_ID', '0123456789abcdef');

    const e2eConfig = await getNextConfig();

    expect(e2eConfig.output).toBeUndefined();

    vi.stubEnv('ORIGEN_E2E_RUN_ID', '');
    const productionConfig = await getNextConfig();

    expect(productionConfig.output).toBe('standalone');
  });

  it('does not accept an arbitrary TypeScript config path from the environment', async () => {
    vi.stubEnv('ORIGEN_E2E_TSCONFIG_PATH', '../../untrusted.json');

    const config = await getNextConfig();

    expect(config.typescript?.tsconfigPath).toBe('tsconfig.json');
  });
});
