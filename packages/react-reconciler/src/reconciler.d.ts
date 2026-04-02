/**
 * ============================================================================
 * 构建时全局变量声明 - 环境判断标志
 * ============================================================================
 *
 * 【作用】
 * 这是一个 TypeScript 类型声明文件，为全局变量 `__DEV__` 进行类型声明，
 * 使得在代码中引用 `__DEV__` 时 TypeScript 编译器不会报"找不到变量"的错误。
 *
 * 【为什么需要这个声明】
 * 在源代码中（例如 workLoop.ts 第41行），我们直接使用 `__DEV__`：
 *   if (__DEV__) {
 *       console.error('Error occurred during work loop:', error);
 *   }
 *
 * 但 TypeScript 需要知道这个变量的类型定义。由于 `__DEV__` 是在构建时
 * 由 Rollup 替换插件注入的，不会在源代码中被定义，所以需要在这里声明。
 *
 * 【构建流程详解 - 为什么代码能够跑通】
 *
 * 1️⃣ 【开发阶段 - TypeScript 编译】
 *    - TypeScript 编译器看到 `if (__DEV__)` 这样的代码
 *    - 通过 reconciler.d.ts 的声明，知道 `__DEV__` 是一个 boolean 类型
 *    - ✅ 类型检查通过，不报错
 *
 * 2️⃣ 【构建阶段 - Rollup 变量替换】
 *    - 执行 `pnpm build` 时，Rollup 加载配置：scripts/rollup/utils.js
 *    - getBaseRollupPlugins() 函数创建的插件栈包含：
 *      ```
 *      replace({ __DEV__: true })  // @rollup/plugin-replace
 *      ↓
 *      cjs()                         // @rollup/plugin-commonjs
 *      ↓
 *      ts()                          // rollup-plugin-typescript2
 *      ```
 *    - replace 插件的作用：全局搜索所有源代码中的 `__DEV__` 文本
 *      - 把所有 `__DEV__` 替换为字面量 `true`
 *    - 替换后的代码变成：
 *      ```
 *      if (true) {
 *          console.error('Error occurred during work loop:', error);
 *      }
 *      ```
 *
 * 3️⃣ 【构建优化 - Tree-shaking】
 *    - Rollup 和 Terser（代码压缩器）识别出 `if (true)` 这个常量条件
 *    - 自动进行"死代码消除"（dead code elimination）
 *    - 最终生成的生产包中：
 *      - 开发代码（console.error）不存在
 *      - 产物体积更小
 *
 * 4️⃣ 【运行时执行】
 *    - 浏览器/Node.js 加载构建后的 index.js
 *    - 由于 `__DEV__` 已被替换为 `true` 并优化，代码能够正常执行
 *    - ✅ 没有 undefined 错误，因为变量已在构建时被转换为常量
 *
 * 【为什么这样设计】
 * 这是 React 源码中的标准模式：
 * - 允许开发时打印调试信息
 * - 生产构建时自动移除这些调试代码，减小包体积
 * - 性能提升：减少运行时条件判断，因为条件已在构建时被确定
 * - 对标 React 官方源码的 __DEV__ 处理方式
 *
 * 【技术栈总结】
 *   TypeScript 声明 → Rollup 替换 → Tree-shaking → 最终产物
 *  reconciler.d.ts  utils.js      rollup       index.js
 *
 * 【相关文件】
 * - scripts/rollup/utils.js    - 配置 replace 插件，设置 __DEV__: true
 * - workLoop.ts               - 使用 __DEV__ 进行条件编译
 * - package.json              - 执行 pnpm build 时触发以上流程
 */
declare let __DEV__: boolean;

/** 4. 状态更新机制
 * 首先实现createContainer,也就是创建整个应用的根节点FiberRootNode,并将FiberRootNode与HostRootNode连接起来,
 * updateContainer会创建Update,并将Update enqueue队列之中，这样就把首屏的渲染跟触发的状态更新机制连接起来
 * 触发的状态更新是保存在Fiber节点上的UpdateQueue中，UpdateQueue是一个链表结构，有好几种处理方式如：
 * 更新Update的结构createUpdate,保存Update的结构enqueueUpdate,插入队列processUpdateQueue等，
 * 最终会调用scheduleUpdateOnFiber函数
 *
 * 接着updateContainer调用createUpdate，enqueueUpdate，实现Update和UpdateQueue的创建和入队，最后调用scheduleUpdateOnFiber函数开始调度，
 * scheduleUpdateOnFiber函数会调用markUpdateLaneFromFiberToRoot函数，
 * 向上遍历一直遍历到FiberRootNode节点，
 * renderRoot函数会调用prepareFreshStack函数初始化，
 * 根据FiberRootNode.current，生成HostRootFiber对应的workInProgress的HostRootFiber节点
 *
 * 之后调用workLoop函数，workLoop其实是个递归的流程，
 * 向下递的阶段是beginWork，向上归的阶段是completeUnitOfWork中的completeWork，
 */
