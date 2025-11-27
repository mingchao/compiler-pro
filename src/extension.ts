import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { compileVueFile } from './vueCompiler';
import { compileLessFromVue } from './lessCompiler';
import { FlcConfig } from './types';


export function activate(context: vscode.ExtensionContext) {
    console.log('Compiler Pro is now active!');
    
    // 编译函数
    const compileOnSave = async (uri: vscode.Uri) => {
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
            await compileVueFile(filePath, config);
            console.log('[Compiler Pro] JS compiled successfully');
            
            // 编译 Less 部分（如果存在）
            console.log('[Compiler Pro] Compiling Less...');
            await compileLessFromVue(filePath, config);
            console.log('[Compiler Pro] Less compiled successfully');
            
            // 显示成功消息
            const fileName = path.basename(filePath);
            vscode.window.showInformationMessage(`✓ Compiled: ${fileName}`, 'Dismiss');
        } catch (error: any) {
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

export function deactivate() {
    console.log('Compiler Pro is now deactivated');
}

/**
 * 获取配置：优先查找与 vue 文件同目录的 flc.json，如果没有则使用默认配置
 */
function getFlcConfig(vueFilePath: string): FlcConfig {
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

