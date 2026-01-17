import { initConfig } from './config/index.js';
import { startServer } from './api/index.js';

async function main() {
  try {
    // 初始化配置
    initConfig();
    console.log('Configuration loaded successfully');

    // 启动服务器
    startServer();
  } catch (error) {
    console.error('Failed to start application:', error);
    process.exit(1);
  }
}

main();
