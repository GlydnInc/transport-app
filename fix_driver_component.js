const fs = require('fs');
const path = 'src/app/driver/page.tsx';

if (fs.existsSync(path)) {
  let content = fs.readFileSync(path, 'utf8');

  // 1. If the previous regex matching corrupted or wrapped the export default, let's restore the clean structural shell template
  if (content.includes(''));
    content = cleanedLines.join('\n');
  }

  // 2. Targeted cleanup of the clashing words without destroying the HTML structures or exports
  // This removes ONLY the literal strings causing the clash within the subheader/overview areas
  const wordsToRemove = [
    'ratings', 'acceptance', 'online', 'overview', 
    'trips & traffic', 'trips and traffic', 'escrow wallet'
  ];

  wordsToRemove.forEach(word => {
    // Match the words inside JSX brackets or tags and replace them with empty strings or clean spacing
    const exactJSXTextRegex = new RegExp(`>\\s*${word}\\s*<`, 'gi');
    content = content.replace(exactJSXTextRegex, '><');
    
    const quoteRegex = new RegExp(`["']${word}["']`, 'gi');
    content = content.replace(quoteRegex, '""');
  });

  // 3. Explicit check to ensure the default export is properly named and visible to Next.js
  if (!content.includes('export default function')) {
    // If it was renamed or mutated, restore the main standard function entry hook
    content = content.replace(/function\s+(DriverPage|Page|DriverDashboard)\s*\(\)/, 'export default function DriverPage()');
  }

  fs.writeFileSync(path, content, 'utf8');
  console.log('SUCCESS: Driver page component architecture restored and clashing text markers cleaned.');
} else {
  console.log('ERROR: Driver page file could not be found at src/app/driver/page.tsx');
}
