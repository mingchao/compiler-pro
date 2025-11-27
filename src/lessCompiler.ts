import * as fs from 'fs';
import * as path from 'path';
import { FlcConfig } from './types';

const less = require('less');
const compiler = require('vue-template-compiler');

export async function compileLessFromVue(vueFilePath: string, config: FlcConfig) {
    const content = fs.readFileSync(vueFilePath, 'utf-8');
    
    // 解析 Vue 单文件组件
    const parsed = compiler.parseComponent(content);
    
    // 检查是否有 style 标签
    if (!parsed.styles || parsed.styles.length === 0) {
        return; // 没有样式，不编译
    }
    
    // 只处理 lang="less" 或没有 lang 属性的样式（默认当作 less）
    const lessStyles = parsed.styles.filter((style: any) => 
        !style.lang || style.lang === 'less'
    );
    
    if (lessStyles.length === 0) {
        return;
    }
    
    // 合并所有 less 样式
    let lessContent = lessStyles.map((style: any) => style.content).join('\n');
    
    // 如果没有内容，不编译
    if (!lessContent.trim()) {
        return;
    }
    
    try {
        // 编译 Less 为 CSS
        let cssResult = await less.render(lessContent, {
            compress: false, // 先不压缩，后面统一压缩
            sourceMap: false
        });
        
        let cssCode = cssResult.css;
        
        // 压缩 CSS（如果需要）
        if (config.minify) {
            // 简单的 CSS 压缩：移除注释、多余空格等
            cssCode = cssCode
                .replace(/\/\*[\s\S]*?\*\//g, '') // 移除注释
                .replace(/\s+/g, ' ') // 多个空格合并为一个
                .replace(/;\s*}/g, '}') // 移除最后一个分号
                .replace(/\s*{\s*/g, '{') // 移除大括号前后的空格
                .replace(/\s*}\s*/g, '}') // 移除大括号前后的空格
                .replace(/\s*:\s*/g, ':') // 移除冒号前后的空格
                .replace(/\s*;\s*/g, ';') // 移除分号前后的空格
                .replace(/\s*,\s*/g, ',') // 移除逗号前后的空格
                .trim();
        }
        
        // 确定输出目录
        const cssOutDir = getCssOutputDir(vueFilePath, config);
        const fileName = path.basename(vueFilePath, '.vue');
        const outputPath = path.join(cssOutDir, `${fileName}.vue.css`);
        
        ensureDir(cssOutDir);
        fs.writeFileSync(outputPath, cssCode, 'utf-8');
    } catch (error: any) {
        throw new Error(`Less compilation error: ${error.message}`);
    }
}

function getCssOutputDir(vueFilePath: string, config: FlcConfig): string {
    const vueDir = path.dirname(vueFilePath);
    
    // 使用配置的 cssOut（默认配置中已经设置了）
    const cssOut = config.cssOut || './';
    // 如果 cssOut 是 './' 或 '.'，直接返回 vue 文件所在目录
    if (cssOut === './' || cssOut === '.' || cssOut === '') {
        return vueDir;
    }
    return path.resolve(vueDir, cssOut);
}

function ensureDir(dir: string) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

