/*
 * Prompify preview picture: lets the Prompify builder show a picture of this app on its project
 * tile. It only answers the builder's preview frame, so it does nothing in the deployed app.
 */
const LIBRARY: string = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/+esm';

if (typeof window !== 'undefined' && window.parent !== window) {
  window.addEventListener('message', async (event: MessageEvent) => {
    const request = event.data as { type?: string; id?: string } | null;

    if (event.source !== window.parent || request?.type !== 'prompify:capture') {
      return;
    }

    const reply = (answer: Record<string, string>) =>
      window.parent.postMessage({ type: 'prompify:thumbnail', id: request.id, ...answer }, '*');
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (width < 320 || height < 200) {
      reply({ error: 'hidden' });
      return;
    }

    try {
      const { toJpeg } = await import(/* @vite-ignore */ LIBRARY);
      const background = [document.body, document.documentElement]
        .map((element) => getComputedStyle(element).backgroundColor)
        .find((colour) => colour && colour !== 'transparent' && colour !== 'rgba(0, 0, 0, 0)');
      const options = { width, height, pixelRatio: Math.min(1, 640 / width), quality: 0.75, backgroundColor: background || '#ffffff' };
      let image: string;

      try {
        image = await toJpeg(document.body, options);
      } catch {
        image = await toJpeg(document.body, { ...options, skipFonts: true });
      }

      reply({ image });
    } catch (error) {
      reply({ error: String(error) });
    }
  });
}

export {};
