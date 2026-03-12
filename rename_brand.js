import fs from 'fs';
import path from 'path';

const searchAndReplace = (dir) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      searchAndReplace(filePath);
    } else if (filePath.endsWith('.jsx') || filePath.endsWith('.js') || filePath.endsWith('.html')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let newContent = content
            .replace(/AURÉLLE/g, 'Dream Look')
            .replace(/Aurélle/g, 'Dream Look')
            .replace(/aurelle\.com/g, 'dreamlook.com');
        
        if (content !== newContent) {
            fs.writeFileSync(filePath, newContent, 'utf8');
            console.log(`Updated: ${filePath}`);
        }
    }
  }
};

searchAndReplace('E:/Prompt - GA/frontend/src');
searchAndReplace('E:/Prompt - GA/frontend/index.html');
