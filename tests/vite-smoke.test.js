import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { build } from "vite";
import { encreCssPlugin } from "../dist/index.mjs";

test("builds a Vite app with the Encre CSS plugin", async () => {
	const root = await mkdtemp(join(tmpdir(), "vite-peisar-encre-smoke-"));

	try {
		await writeFile(
			join(root, "index.html"),
			'<div class="text-red-500">Smoke test</div><script type="module" src="/src.js"></script>',
		);
		await writeFile(join(root, "src.js"), 'import "virtual:encre.css";');

		const outputs = await build({
			configFile: false,
			logLevel: "silent",
			plugins: [encreCssPlugin()],
			root,
			write: false,
		});
		const builds = Array.isArray(outputs) ? outputs : [outputs];
		const cssAssets = builds.flatMap(({ output }) =>
			output.filter(
				(file) => file.type === "asset" && file.fileName.endsWith(".css"),
			),
		);

		assert.ok(cssAssets.length > 0, "Vite should emit a CSS asset");
		for (const asset of cssAssets) {
			assert.ok(
				!String(asset.source).includes(
					":root{--vite-peisar-encre-css-placeholder:1}",
				),
				"the plugin should replace its build placeholder",
			);
		}
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});
