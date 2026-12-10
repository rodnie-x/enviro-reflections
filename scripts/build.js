const fs = require('fs');
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
for (const f of ['index.html', 'styles.css', 'app.js', 'utils.js', 'config.js']) fs.copyFileSync(f, `dist/${f}`);
console.log('Built dist/');
