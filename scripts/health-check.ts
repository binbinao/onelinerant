#!/usr/bin/env tsx
/**
 * 健康检查脚本
 * 检查应用各个组件的健康状态
 */

import { getConfig } from '../src/config/index.js';
import * as fs from 'fs/promises';
import * as path from 'path';

async function healthCheck() {
  console.log('🏥 开始健康检查...\n');

  const checks: Array<{ name: string; status: boolean; message: string }> = [];

  // 1. 检查配置
  try {
    getConfig();
    checks.push({ name: '配置加载', status: true, message: '配置加载成功' });
  } catch (error) {
    checks.push({
      name: '配置加载',
      status: false,
      message: error instanceof Error ? error.message : '配置加载失败',
    });
  }

  // 2. 检查输出目录
  try {
    const outputDir = path.join(process.cwd(), 'output');
    await fs.access(outputDir);
    checks.push({ name: '输出目录', status: true, message: '输出目录存在' });
  } catch {
    try {
      await fs.mkdir(path.join(process.cwd(), 'output'), { recursive: true });
      checks.push({ name: '输出目录', status: true, message: '输出目录已创建' });
    } catch (error) {
      checks.push({
        name: '输出目录',
        status: false,
        message: error instanceof Error ? error.message : '无法创建输出目录',
      });
    }
  }

  // 3. 检查临时目录
  try {
    const tempDir = path.join(process.cwd(), 'temp');
    await fs.access(tempDir);
    checks.push({ name: '临时目录', status: true, message: '临时目录存在' });
  } catch {
    try {
      await fs.mkdir(path.join(process.cwd(), 'temp'), { recursive: true });
      checks.push({ name: '临时目录', status: true, message: '临时目录已创建' });
    } catch (error) {
      checks.push({
        name: '临时目录',
        status: false,
        message: error instanceof Error ? error.message : '无法创建临时目录',
      });
    }
  }

  // 4. 检查Node.js版本
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1), 10);
  if (majorVersion >= 20) {
    checks.push({ name: 'Node.js版本', status: true, message: `Node.js ${nodeVersion}` });
  } else {
    checks.push({
      name: 'Node.js版本',
      status: false,
      message: `需要 Node.js >= 20.19.0，当前: ${nodeVersion}`,
    });
  }

  // 5. 检查编译产物
  try {
    await fs.access(path.join(process.cwd(), 'dist', 'index.js'));
    checks.push({ name: '编译产物', status: true, message: 'dist/index.js 存在' });
  } catch {
    checks.push({ name: '编译产物', status: false, message: '请先运行 npm run build' });
  }

  // 输出结果
  console.log('检查结果：\n');
  let allPassed = true;
  for (const check of checks) {
    const icon = check.status ? '✅' : '❌';
    console.log(`${icon} ${check.name}: ${check.message}`);
    if (!check.status) {
      allPassed = false;
    }
  }

  console.log('');
  if (allPassed) {
    console.log('✅ 所有检查通过！');
    process.exit(0);
  } else {
    console.log('❌ 部分检查未通过，请修复后重试');
    process.exit(1);
  }
}

healthCheck();
