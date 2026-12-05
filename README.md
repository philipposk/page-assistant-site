# Page Assistant — website

Marketing + docs site for [Page Assistant](https://github.com/philipposk/page-assistant): an embeddable, grounded, voice-capable assistant that reads any web app and performs real actions, with an `llm.txt` for other agents.

Static site — no build. Open `index.html` or serve the folder.

## Demo video

The two-voice product demo renders from the `demo-pipeline` repo:

```bash
DEMO_URL=https://greenpert.6x7.gr node pipeline.mjs greenpert-assistant --mode=zoom
```

Drop the resulting MP4 at `assets/demo.mp4` (gitignored by default; commit it or host it on a CDN).

## License

MIT © Philippos Kontistakis

## Local repository guide (beta)

Serve this folder with a static server and open `/assistant/`. **Use example** opens real repository-tool results for the three synthetic documents in `examples/harbour/`. **Open guide file** accepts the JSON printed by the SDK beta CLI `repo-search`; it reads the file only in the current tab. The on-page search filters those exported excerpts, not the entire repository. Imported data is not uploaded or persisted. An export is plain text and may contain private excerpts: only give it to the person authorized to see them. Commit citations identify an operator-selected snapshot, not what is deployed or what a visitor may do.

To refresh the public sample after building the matching SDK beta:

```sh
node scripts/build-guide-sample.mjs /path/to/page-assistant/packages/cli/dist/index.js
node --test test/guide.test.mjs
```

**View setup instructions** opens the site’s existing installation section. This documentation preview does **not** make model calls or grant authenticated app actions. Register and authorize those on the app's own SDK host.
