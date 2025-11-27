export interface FlcConfig {
    compile: boolean;
    out: string;
    cssOut?: string;  // CSS 输出目录，如果不配置则使用与 out 同级的 css 目录
    minify?: boolean;
    minifyOptions?: any;
}

