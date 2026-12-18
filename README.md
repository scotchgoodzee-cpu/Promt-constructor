# Prompt Studio

A bilingual (Russian/English) browser tool for drafting and organizing AI video prompts. Build prompts from presets for framing, camera movement, lighting, palette, casting, and editing. The app also assembles negative and animation prompts.

## Run locally

Requires Node.js 20 or newer. No package installation or API key is required.

```sh
npm run build:web
npm start
```

Open http://127.0.0.1:4173. The web build is in `dist-web/` and can be served by a static host. Settings are kept in the browser. The app prepares text; it does not generate video itself.

## Contributing

For bug reports, include the browser version, steps to reproduce, and expected behavior. Do not include private prompts, media, or credentials in issues. Preset data lives in `src/`. Before submitting changes, run the web build and test prompt generation in the browser.

## License

MIT. See [LICENSE](LICENSE).
