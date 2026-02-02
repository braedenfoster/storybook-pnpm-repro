import type { StorybookConfig } from "@storybook/vue3-vite";

const config: StorybookConfig = {
  framework: "@storybook/vue3-vite",
  stories: ["../src/**/*.stories.ts"],
  addons: ["@storybook/addon-vitest"],
  core: {
    builder: "@storybook/builder-vite",
  },
};

export default config;
