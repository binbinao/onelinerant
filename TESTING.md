# 测试文档

本文档说明项目的测试策略和如何运行测试。

## 测试结构

项目使用 Vitest 作为测试框架，测试文件遵循以下命名约定：
- 单元测试：`*.test.ts`
- 集成测试：`*.integration.test.ts`
- E2E测试：`*.e2e.test.ts`

## 测试分类

### 1. 单元测试

测试各个模块的独立功能：

- `src/config/index.test.ts` - 配置管理测试
- `src/user-input/index.test.ts` - 用户输入测试
- `src/content-moderation/index.test.ts` - 内容审核测试
- `src/script-generation/index.test.ts` - 剧本生成测试
- `src/api/middleware.test.ts` - API中间件测试

### 2. 集成测试

测试模块之间的协作：

- `src/core/pipeline.test.ts` - Pipeline集成测试

### 3. E2E测试

测试完整的用户流程：

- `src/core/pipeline.e2e.test.ts` - 端到端流程测试

### 4. 错误场景测试

测试各种错误情况：

- `src/core/pipeline.error.test.ts` - 错误处理测试

### 5. 性能测试

测试性能和并发处理：

- `src/core/pipeline.performance.test.ts` - 性能测试

### 6. 边界测试

测试边界条件和特殊情况：

- `src/content-moderation/boundary.test.ts` - 内容审核边界测试

## 运行测试

### 运行所有测试

```bash
npm test
```

### 运行特定类型的测试

```bash
# E2E测试
npm run test:e2e

# 错误场景测试
npm run test:error

# 性能测试
npm run test:performance
```

### 生成测试覆盖率报告

```bash
npm run test:coverage
```

覆盖率报告会生成在 `coverage/` 目录下。

## 测试覆盖率目标

- 核心模块：>= 80%
- 工具模块：>= 70%
- 整体覆盖率：>= 75%

## 测试最佳实践

1. **隔离性**：每个测试应该独立运行，不依赖其他测试的状态
2. **可重复性**：测试应该在任何环境下都能重复运行
3. **快速执行**：单元测试应该快速执行（< 100ms）
4. **清晰命名**：测试名称应该清楚描述测试的内容
5. **Mock外部依赖**：使用Vitest的mock功能隔离外部依赖

## 持续集成

在CI/CD流程中，所有测试必须通过才能部署：

```bash
npm test && npm run lint
```

## 测试数据

测试使用mock数据，不依赖真实的API调用。这确保了：
- 测试速度快
- 测试稳定（不受网络影响）
- 测试成本低（不消耗API配额）

## 故障排查

如果测试失败：

1. 检查测试环境是否正确配置
2. 确认所有依赖已安装：`npm install`
3. 检查mock是否正确设置
4. 查看测试输出中的详细错误信息
