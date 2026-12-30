import assert from "node:assert/strict";
import { test } from "node:test";
import { encreCssPlugin } from "../dist/index.mjs";

const virtualId = "virtual:encre.css";
const resolvedVirtualId = `\0${virtualId}`;
const cssPlaceholder = ":root{--vite-peisar-encre-css-placeholder:1}";

test("config excludes Encre from dependency optimization and externalizes it for SSR", () => {
	const config = encreCssPlugin().config();

	assert.deepEqual(config.optimizeDeps.exclude, ["peisar-encre"]);
	assert.deepEqual(config.ssr.external, ["peisar-encre"]);
});

test("resolves the virtual stylesheet ID", () => {
	const plugin = encreCssPlugin();

	assert.equal(plugin.resolveId(virtualId), resolvedVirtualId);
	assert.equal(plugin.resolveId("other:module"), undefined);
});

test("transforms matching files without changing their source", () => {
	const plugin = encreCssPlugin({ exclude: /ignored/ });

	assert.equal(plugin.transform("<div />", "/src/App.tsx?raw"), null);
	assert.equal(plugin.transform("<div />", "/src/ignored.tsx"), null);
	assert.equal(plugin.transform("body {}", "/src/site.css"), null);
});

test("returns a placeholder for the virtual stylesheet during builds", async () => {
	const plugin = encreCssPlugin();

	assert.equal(await plugin.load(resolvedVirtualId), cssPlaceholder);
	assert.equal(await plugin.load("other:module"), undefined);
});

test("replaces the build placeholder and preserves surrounding CSS", async () => {
	const plugin = encreCssPlugin();
	const bundle = {
		"style.css": {
			type: "asset",
			source: `before${cssPlaceholder}after`,
		},
		"other.css": {
			type: "asset",
			source: "unchanged",
		},
	};

	await plugin.generateBundle({}, bundle);

	assert.ok(bundle["style.css"].source.startsWith("before"));
	assert.ok(bundle["style.css"].source.endsWith("after"));
	assert.ok(!bundle["style.css"].source.includes(cssPlaceholder));
	assert.equal(bundle["other.css"].source, "unchanged");
});

test("replaces placeholders in binary CSS assets", async () => {
	const plugin = encreCssPlugin();
	const bundle = {
		"style.css": {
			type: "asset",
			source: new TextEncoder().encode(`before${cssPlaceholder}after`),
		},
	};

	await plugin.generateBundle({}, bundle);

	assert.ok(typeof bundle["style.css"].source === "string");
	assert.ok(bundle["style.css"].source.startsWith("before"));
	assert.ok(bundle["style.css"].source.endsWith("after"));
	assert.ok(!bundle["style.css"].source.includes(cssPlaceholder));
});

test("reports when the build output has no stylesheet placeholder", async () => {
	const plugin = encreCssPlugin();
	const bundle = {
		"style.css": {
			type: "asset",
			source: "no placeholder",
		},
	};

	await assert.rejects(
		plugin.generateBundle({}, bundle),
		/Could not find the Encre CSS placeholder in the build output/,
	);
});
