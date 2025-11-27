"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const vueCompiler_1 = require("./vueCompiler");
const lessCompiler_1 = require("./lessCompiler");
function activate(context) {
    console.log('Compiler Pro is now active!');
    // 编译函数
    const compileOnSave = async (uri) => {
        try {
            const filePath = uri.fsPath;
            console.log('[Compiler Pro] Compiling:', filePath);
            // 获取配置（优先同目录的 flc.json，否则使用默认配置）
            const config = getFlcConfig(filePath);
            console.log('[Compiler Pro] Config:', JSON.stringify(config, null, 2));
            if (!config.compile) {
                console.log('[Compiler Pro] Compilation disabled in config');
                return; // 配置中关闭了编译
            }
            // 编译 Vue 文件（JS 部分）
            console.log('[Compiler Pro] Compiling JS...');
            await (0, vueCompiler_1.compileVueFile)(filePath, config);
            console.log('[Compiler Pro] JS compiled successfully');
            // 编译 Less 部分（如果存在）
            console.log('[Compiler Pro] Compiling Less...');
            await (0, lessCompiler_1.compileLessFromVue)(filePath, config);
            console.log('[Compiler Pro] Less compiled successfully');
            // 显示成功消息
            const fileName = path.basename(filePath);
            vscode.window.showInformationMessage(`✓ Compiled: ${fileName}`, 'Dismiss');
        }
        catch (error) {
            const errorMsg = `Compiler Pro Error: ${error.message}`;
            vscode.window.showErrorMessage(errorMsg);
            console.error('[Compiler Pro] Error:', error);
        }
    };
    // 监听文档保存事件（自动编译）
    const onDidSaveDocument = vscode.workspace.onDidSaveTextDocument((document) => {
        const fileName = document.fileName;
        const isVueFile = fileName.endsWith('.vue');
        const isFileScheme = document.uri.scheme === 'file';
        console.log('[Compiler Pro] Document saved:', fileName, 'isVue:', isVueFile, 'isFile:', isFileScheme);
        if (isVueFile && isFileScheme) {
            compileOnSave(document.uri);
        }
    });
    context.subscriptions.push(onDidSaveDocument);
    // 提供手动编译命令
    const compileCommand = vscode.commands.registerCommand('fl-compiler-pro.compile', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || !editor.document.fileName.endsWith('.vue')) {
            vscode.window.showWarningMessage('Please open a .vue file first');
            return;
        }
        await compileOnSave(editor.document.uri);
        vscode.window.showInformationMessage('✓ Compiled successfully');
    });
    context.subscriptions.push(compileCommand);
}
exports.activate = activate;
function deactivate() {
    console.log('Compiler Pro is now deactivated');
}
exports.deactivate = deactivate;
/**
 * 获取配置：优先查找与 vue 文件同目录的 flc.json，如果没有则使用默认配置
 */
function getFlcConfig(vueFilePath) {
    const vueDir = path.dirname(vueFilePath);
    const configPath = path.join(vueDir, 'flc.json');
    // 如果同目录存在 flc.json，读取配置
    if (fs.existsSync(configPath)) {
        const content = fs.readFileSync(configPath, 'utf-8');
        const config = JSON.parse(content);
        return {
            compile: config.compile !== false,
            out: config.out || './',
            cssOut: config.cssOut || './',
            minify: config.minify !== false,
            minifyOptions: config.minifyOptions || {}
        };
    }
    // 如果没有配置文件，使用默认配置（同目录输出，不创建子文件夹）
    return {
        compile: true,
        out: './',
        cssOut: './',
        minify: true,
        minifyOptions: {}
    };
}
//# sourceMappingURL=extension.js.map