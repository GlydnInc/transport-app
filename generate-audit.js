const fs = require('fs');
const path = require('path');

// Configuration: Folders and files to absolutely skip to avoid multi-megabyte garbage
const BLACKLISTED_DIRECTORIES = new Set(['.git', 'node_modules', '.next', 'dist', 'out', 'build']);
const BLACKLISTED_FILES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', '.DS_Store', 'generate-audit.js', 'project-audit.md']);
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.json', '.css', '.md', '.env', '.local', '.prisma', '.sql']);

let outputContent = "# GLYDN CODEBASE FULL RECOVERY AUDIT\n\n";

function buildTree(dir, prefix = '') {
    let treeStr = '';
    const items = fs.readdirSync(dir).sort();
    
    items.forEach((item, index) => {
        if (BLACKLISTED_DIRECTORIES.has(item) || BLACKLISTED_FILES.has(item)) return;
        
        const fullPath = path.join(dir, item);
        const isLast = index === items.length - 1;
        const pointer = isLast ? '└── ' : '├── ';
        
        treeStr += `${prefix}${pointer}${item}\n`;
        
        if (fs.statSync(fullPath).isDirectory()) {
            treeStr += buildTree(fullPath, prefix + (isLast ? '    ' : '│   '));
        }
    });
    return treeStr;
}

function appendFileContents(dir) {
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
        if (BLACKLISTED_DIRECTORIES.has(item) || BLACKLISTED_FILES.has(item)) return;
        
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            appendFileContents(fullPath);
        } else {
            const ext = path.extname(item).toLowerCase();
            if (TEXT_EXTENSIONS.has(ext) || item.startsWith('.')) {
                try {
                    const content = fs.readFileSync(fullPath, 'utf8');
                    const relativePath = path.relative(process.cwd(), fullPath);
                    
                    outputContent += `\n---\n\n## FILE: ${relativePath}\n`;
                    outputContent += `\`\`\`${ext.replace('.', '') || 'text'}\n`;
                    outputContent += content;
                    outputContent += `\n\`\`\`\n`;
                } catch (err) {
                    outputContent += `\n## FILE: ${item} (ERROR READING: ${err.message})\n`;
                }
            }
        }
    });
}

console.log("=== STARTING FULL CODEBASE EXTRACTION ===");
console.log("Mapping project structure tree...");
outputContent += "## PROJECT STRUCTURE TREE\n\`\`\`text\n";
outputContent += buildTree(process.cwd());
outputContent += "\`\`\`\n\n## ALL SOURCE CODE CONTENTS\n";

console.log("Extracting all trackable, untracked, and modified file contents...");
appendFileContents(process.cwd());

fs.writeFileSync('project-audit.md', outputContent, 'utf8');
console.log("=== SUCCESS ===");
console.log("Your entire project structure and all raw codes have been extracted into: project-audit.md");
