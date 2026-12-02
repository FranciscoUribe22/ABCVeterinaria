module.exports = {
  apps: [
    {
      name: 'abcveterinaria-api',
      cwd: './backend',
      script: 'src/server.js',
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        TZ: 'America/Mexico_City',
      },
    },
  ],
};
