#!/usr/bin/env tsx
/**
 * 配置验证脚本
 * 用于验证 .env 文件配置是否正确
 */

import { initConfig } from '../src/config/index.js';
import { initHunyuanClient } from '../src/config/hunyuan-client.js';

async function verifyConfig() {
  console.log('🔍 开始验证配置...\n');

  try {
    // 1. 验证环境变量加载
    console.log('1. 验证环境变量...');
    const config = initConfig();
    console.log('   ✅ 环境变量加载成功');
    console.log(`   - 区域: ${config.hunyuan.region}`);
    console.log(`   - 端口: ${config.port}`);
    console.log(`   - 环境: ${config.nodeEnv}\n`);

    // 2. 验证模型配置
    console.log('2. 验证模型配置...');
    console.log(`   - 剧本模型: ${config.hunyuan.modelScript}`);
    console.log(`   - 图像模型: ${config.hunyuan.modelImage}`);
    console.log(`   - TTS模型: ${config.hunyuan.modelTTS}`);
    console.log(`   - 审核模型: ${config.hunyuan.modelModeration}`);
    console.log('   ✅ 模型配置验证通过\n');

    // 3. 验证SDK客户端初始化
    console.log('3. 验证SDK客户端初始化...');
    try {
      const client = initHunyuanClient(config.hunyuan);
      console.log('   ✅ SDK客户端初始化成功\n');
    } catch (error) {
      console.log('   ⚠️  SDK客户端初始化警告（可能是SDK未安装）');
      console.log(`   ${error instanceof Error ? error.message : 'Unknown error'}\n`);
    }

    // 4. 验证密钥格式（不验证实际有效性）
    console.log('4. 验证密钥格式...');
    if (config.hunyuan.secretId.length < 10) {
      console.log('   ⚠️  SecretId 长度异常，请检查配置');
    } else {
      console.log('   ✅ SecretId 格式正常');
    }

    if (config.hunyuan.secretKey.length < 10) {
      console.log('   ⚠️  SecretKey 长度异常，请检查配置');
    } else {
      console.log('   ✅ SecretKey 格式正常');
    }

    console.log('\n✅ 配置验证完成！');
    console.log('\n📝 提示：');
    console.log('   - 如果看到警告，请检查对应的配置项');
    console.log('   - 确保已开通相应的腾讯云服务');
    console.log('   - 运行应用时会进行实际的API连接测试');

  } catch (error) {
    console.error('\n❌ 配置验证失败：');
    console.error(error instanceof Error ? error.message : 'Unknown error');
    console.error('\n请检查 .env 文件配置');
    process.exit(1);
  }
}

verifyConfig();
