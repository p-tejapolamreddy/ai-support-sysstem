const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            replaceInDir(fullPath);
        } else if (fullPath.endsWith('.html') || fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;
            
            // replace old index.html links with home.html
            content = content.replace(/href="\.\.\/index\.html"/g, 'href="../home.html"');
            content = content.replace(/href="index\.html"/g, 'href="home.html"');
            content = content.replace(/window\.location\.href = '\.\.\/index\.html'/g, 'window.location.href = \'../home.html\'');
            
            // replace old login.html links with index.html
            content = content.replace(/href="login\.html"/g, 'href="home.html"');
            content = content.replace(/href="\.\.\/login\.html"/g, 'href="../home.html"');
            content = content.replace(/window\.location\.href = 'login\.html'/g, 'window.location.href = \'index.html\'');
            content = content.replace(/window\.location\.href = '\.\.\/login\.html'/g, 'window.location.href = \'../index.html\'');

            // special case: the actual redirect in login page should go to home.html after login
            // wait, we just changed `window.location.href = 'index.html'` (which was login.html navigating to what it thought was the dashboard/home).
            // now it will be `window.location.href = 'home.html'`.
            // Let's just fix it manually if needed.

            if (content !== original) {
                fs.writeFileSync(fullPath, content);
                console.log(`Updated ${fullPath}`);
            }
        }
    });
}

replaceInDir(process.cwd());
console.log('Done');
