module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      //'transform-remove-console',
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './',
            '@/database': './database',
            '@/services': './services',
            '@/components': './components',
            '@/utils': './utils',
            '@/assets': './assets',
          },
          extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
        },
      ],
    ],
    env: {
      production: {
        // Comentado temporariamente para manter logs no build de produção
        // plugins: ['transform-remove-console'],
      },
    },
  };
};
