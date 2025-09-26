module.exports = {
  webpack: (config) => {
    config.resolve.fallback = {
      fs: false,
      path: false,
      async_hooks: false,
    };

    config.ignoreWarnings = [{ module: /@forge\/api/ }];

    return config;
  },
};
