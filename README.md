<div align="center">
 <img src="https://peisar.suseejs.org/peisar.svg" width="128" height="128" alt="Peisar" />
  <h1>Vite plugin for Encre CSS</h1>
  <p>Generate Encre CSS from your Vite application sources.</p>
</div>

## `encre-css`

[`encre-css`](https://gitlab.com/encre-org/encre-css) is a Tailwind CSS-compatible utility-first CSS generation library written in Rust. Both `peisar-encre` and this Vite plugin are based on the latest `encre-css` version, `0.21.1`.

Since `encre-css` `v0.16.0`, it supports only Tailwind CSS v4. Therefore, this plugin and `peisar-encre` support Tailwind CSS v4 only; they do not support Tailwind CSS v3.


## About

`vite-peisar-encre` integrates [`peisar-encre`](https://www.npmjs.com/package/peisar-encre) with Vite. It collects class names from your HTML-like source files and generates the corresponding stylesheet during development and production builds.

> **This is an unofficial plugin.** It is not the official Vite plugin for Encre CSS and is not affiliated with or endorsed by the Encre CSS project. The official plugin is [`encre-css-vite`](https://gitlab.com/encre-org/encre-css-vite).
>
> This plugin includes compatibility fixes for Vite 7 and Vite 8. Its peer dependency range supports both major versions (`^7.0.0 || ^8.0.0`); the official plugin currently declares a peer dependency for Vite major 7 only.

## Installation

Install the plugin and its Encre compiler peer dependency:

```sh
npm install -D vite-peisar-encre peisar-encre
```

## Setup

Register the plugin in your Vite configuration and import its virtual stylesheet once in your application entry point:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { encreCssPlugin } from "vite-peisar-encre";

export default defineConfig({
  plugins: [encreCssPlugin()],
});
```

```ts
// src/main.ts
import "virtual:encre.css";
```

The plugin scans the Vite HTML entry and matching source modules for Encre classes. In development it refreshes the virtual stylesheet when scanned sources change. During a production build it generates the stylesheet after source collection is complete.

**example usage** : <https://github.com/phothinmg/vite-peisar-example/blob/main/vite.config.ts>

**example site** : <https://vite-peisar-example.vercel.app/>

## Plugin options

Pass an optional `EncrePluginOptions` object to `encreCssPlugin(options)`:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `encreConfig` | `EncreConfig` | See [Encre compiler defaults](#encre-compiler-options) | Configuration passed to the Encre compiler. |
| `minify` | `boolean` | `false` | Minify the generated stylesheet. |
| `include` | `RegExp` | HTML, JSX, TSX, Vue, Svelte, Markdown | Match source file paths to scan. |
| `exclude` | `RegExp` | None | Skip matching source file paths, even if they match `include`. |

For example, scan additional source types and add classes that are generated dynamically and cannot be discovered by scanning:

```ts
encreCssPlugin({
  include: /\.(html|js|jsx|ts|tsx|vue|svelte|md)$/,
  exclude: /node_modules/,
  minify: true,
  encreConfig: {
    safeList: ["bg-brand-500", "text-white"],
  },
});
```

`include` and `exclude` apply to Vite module file paths. The HTML entry point is collected separately.

## Encre compiler options

`encreConfig` uses the `EncreConfig` options from `peisar-encre`. The plugin supplies these defaults when an option is omitted:

| `encreConfig` field | Plugin default | Description |
| --- | --- | --- |
| `safeList` | `[]` | Utility classes to always emit, useful for dynamically constructed class names. |
| `preFlight` | `{ type: "Full" }` | CSS reset behavior. Use `{ type: "None" }` to disable the reset or `{ type: "Custom", customs: ["..."] }` to provide custom reset CSS snippets. |
| `plugins` | `{ typography: true }` | Encre compiler plugins. Typography utilities are enabled by default; set `typography: false` to disable them. |
| `extras` | `[]` | Additional Encre configuration tables, represented as JSON objects. |
| `layers` | `[]` | Layer name-to-order mappings, represented as records. |
| `maxShortcutDepth` | `5` | Maximum recursive shortcut expansion depth. |
| `shortcuts` | `[]` | Shortcut name-to-class mappings, represented as records. |
| `theme` | `{ darkMode: "media" }` | Theme values for variants and utility colors. |

Theme settings supported by `peisar-encre` include:

- `darkMode`: `"media"` or a class selector; the plugin default is `"media"`.
- `screens`: responsive breakpoint mappings.
- `containers`: container breakpoint mappings.
- `colors`: named color mappings.
- `aria`: ARIA attribute variant mappings.

For example:

```ts
encreCssPlugin({
  encreConfig: {
    theme: {
      darkMode: ".dark",
      screens: [{ tablet: "768px" }],
      colors: [{ brand: "#2463eb" }],
    },
    shortcuts: [{ "btn-primary": "rounded bg-brand px-4 py-2 text-white" }],
    safeList: ["is-open"],
  },
});
```

The `preFlight` variants are:

```ts
{ type: "Full" }
{ type: "None" }
{ type: "Custom", customs: ["/* custom reset CSS */"] }
```

The `Full` reset also accepts font family, font feature-settings, and font variation-settings fields for sans-serif and monospace fonts. See the `EncreConfig` and `EncrePreFlight` types exported by `peisar-encre` for the complete type definitions.

## Typography variants

The `prose-invert` utility works with variants such as `dark:prose-invert`. This support was fixed in `peisar-encre` and is available through this plugin.

## License

Apache-2.0
