# 测试指南

## 方法一：扩展开发宿主（推荐用于开发调试）

这是最常用的开发测试方式，适合在开发过程中实时测试和调试。

### 步骤

1. **安装依赖**
   ```bash
   cd kuozhan/fl-compiler-pro
   npm install
   ```

2. **编译 TypeScript**
   ```bash
   npm run compile
   ```
   或者使用监听模式（自动编译）：
   ```bash
   npm run watch
   ```

3. **启动扩展开发宿主**
   - 在 VSCode 中打开 `kuozhan/fl-compiler-pro` 目录
   - 按 `F5` 键，或者：
     - 点击左侧"运行和调试"图标
     - 选择 "Run Extension"
     - 点击运行按钮

4. **在新窗口中测试**
   - 会弹出一个新的 VSCode 窗口（标题栏显示 `[扩展开发宿主]`）
   - 在这个新窗口中打开你的项目（包含 `.vue` 文件的项目）
   - 打开或保存 `.vue` 文件，扩展会自动编译

5. **查看日志**
   - 在原始 VSCode 窗口的"调试控制台"中可以看到扩展的日志输出
   - 如果出现错误，会在控制台显示

### 优点
- ✅ 实时调试，修改代码后可以立即测试
- ✅ 可以看到控制台日志
- ✅ 可以设置断点调试
- ✅ 不需要打包安装

### 缺点
- ❌ 每次测试都需要启动扩展开发宿主
- ❌ 不能在日常使用的 VSCode 中直接使用

---

## 方法二：打包安装（推荐用于正式使用）

将扩展打包成 `.vsix` 文件，然后本地安装，可以像正式扩展一样使用。

### 步骤

1. **安装 vsce（VSCode 扩展打包工具）**
   ```bash
   npm install -g @vscode/vsce
   ```
   或者使用 npx（不需要全局安装）：
   ```bash
   npx @vscode/vsce package
   ```

2. **编译 TypeScript**
   ```bash
   npm run compile
   ```

3. **打包扩展**
   ```bash
   npm run package
   ```
   或者：
   ```bash
   vsce package
   ```
   
   成功后会在扩展目录生成 `fl-compiler-pro-1.0.0.vsix` 文件

4. **安装扩展**
   
   **方式 A：命令行安装**
   ```bash
   code --install-extension fl-compiler-pro-1.0.0.vsix
   ```
   
   **方式 B：VSCode 界面安装**
   - 打开 VSCode
   - 按 `Cmd+Shift+P` (Mac) 或 `Ctrl+Shift+P` (Windows/Linux)
   - 输入 `Extensions: Install from VSIX...`
   - 选择生成的 `.vsix` 文件
   - 点击"安装"

5. **启用扩展**
   - 安装后，扩展会自动启用
   - 可以在扩展面板中看到 "Compiler Pro"
   - 如果未启用，点击"启用"按钮

6. **测试**
   - 打开包含 `.vue` 文件的项目
   - 保存 `.vue` 文件，应该会自动编译

### 卸载扩展

如果需要卸载：
```bash
code --uninstall-extension fl-compiler-pro
```

或者在 VSCode 扩展面板中点击"卸载"。

### 优点
- ✅ 可以在日常使用的 VSCode 中直接使用
- ✅ 不需要每次都启动扩展开发宿主
- ✅ 体验与从市场安装的扩展一致

### 缺点
- ❌ 修改代码后需要重新打包安装
- ❌ 调试不如开发宿主方便

---

## 测试检查清单

测试时请检查以下内容：

- [ ] 保存 `.vue` 文件时，是否自动生成 `.vue.js` 文件
- [ ] 如果 Vue 文件中有 `<style lang="less">`，是否自动生成 `.less.css` 文件
- [ ] 输出文件是否在正确的位置（根据 `flc.json` 或默认配置）
- [ ] 如果没有 `flc.json`，是否使用默认配置（`./js` 和 `./css`）
- [ ] 如果有 `flc.json`，是否按照配置的路径输出
- [ ] 编译后的 JS 代码是否正确
- [ ] 编译后的 CSS 代码是否正确
- [ ] 如果编译出错，是否显示错误提示

---

## 常见问题

### Q: 按 F5 后没有反应？
A: 检查：
1. 是否已经运行了 `npm install`
2. 是否已经运行了 `npm run compile`（或者使用 `npm run watch`）
3. 查看"问题"面板是否有 TypeScript 编译错误

### Q: 扩展没有自动编译？
A: 检查：
1. 扩展是否已启用（在扩展面板查看）
2. 是否有 `flc.json` 配置文件，且 `compile: true`
3. 查看 VSCode 的输出面板，选择 "Compiler Pro" 查看日志
4. 检查文件路径是否正确

### Q: 打包时出错？
A: 常见错误：
- `vsce` 未安装：运行 `npm install -g @vscode/vsce`
- 缺少必要字段：检查 `package.json` 是否完整
- TypeScript 编译错误：先运行 `npm run compile` 检查错误

### Q: 如何查看扩展日志？
A: 
1. 打开 VSCode 输出面板（`View` → `Output`）
2. 在输出面板的下拉菜单中选择 "Compiler Pro"
3. 或者查看"调试控制台"（如果使用扩展开发宿主）

---

## 快速测试命令

```bash
# 一键安装依赖、编译、打包
cd kuozhan/fl-compiler-pro
npm install
npm run compile
npm run package

# 安装扩展
code --install-extension fl-compiler-pro-1.0.0.vsix
```

