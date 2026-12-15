import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    deps: {
      // Resolve subpath imports to their actual package-relative paths when a
      // package has no `exports` field.
      // https://tsdown.dev/options/dependencies#deps-resolvedepsubpath
      resolveDepSubpath: true,
    },

    dts: {
      // The generator used to produce declaration files.
      // https://tsdown.dev/reference/api/Interface.DtsOptions#generator
      generator: "tsrs",
    },

    // Generate package exports for package.json.
    // https://tsdown.dev/reference/api/Interface.UserConfig#exports
    exports: true,
  },

  lint: {
    // Built-in plugins.
    // https://oxc.rs/docs/guide/usage/linter/plugins.html#supported-plugins
    plugins: ["import", "promise", "node"],

    options: {
      // Enables rules that require TypeScript type information.
      // https://viteplus.dev/guide/lint#type-aware-linting
      typeAware: true,

      // Enables full type checking during linting.
      // https://viteplus.dev/guide/lint#type-aware-linting
      typeCheck: true,
    },
  },
});
