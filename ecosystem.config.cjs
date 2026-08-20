// ecosystem.config.cjs
// Configuración de PM2 para arranque automático en Windows

module.exports = {
  apps: [
    {
      name: 'pharma-loyal-api',
      script: './backend/src/server.js',
      cwd: __dirname,
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      // Reiniciar si consume más de 300MB de RAM
      max_memory_restart: '300M',
      // Reiniciar automáticamente si falla
      autorestart: true,
      watch: false,
      // Logs
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
}
