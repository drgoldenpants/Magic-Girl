// The cloud workers run Chromium under Xvfb with Mesa llvmpipe. The default
// remains Playwright's headless SwiftShader so a display is optional elsewhere.
const mesa = process.env.DRIVER === 'mesa';
export const launchOptions = {
  headless: !mesa,
  args: [
    ...(mesa ? ['--use-gl=angle', '--use-angle=gl', '--ozone-platform=x11']
             : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
    '--ignore-gpu-blocklist', '--disable-dev-shm-usage'
  ]
};
export const probeWidth = process.env.CAP_PROBE === '1' ? 1536 : 0;
