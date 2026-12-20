/**
 * Extends app.json. EXPO_BASE_URL lets the web build live under a sub-path
 * (GitHub Pages serves the repo at /<repo>/); local runs keep the root.
 */
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
