const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'frontend', 'src', 'App.css');
let css = fs.readFileSync(cssPath, 'utf8');

// 1. Replace the inner contents of :root
const rootRegex = /:root\s*\{([\s\S]*?)\}/;
const newRoot = `:root {
  --bg-primary:    #050505;
  --bg-secondary:  #111111;
  --bg-card:       #0a0a0a;
  --bg-card-hover: #141414;
  --border:        #262626;
  --border-light:  #404040;

  --text-primary:  #ffffff;
  --text-secondary:#a1a1aa;
  --text-muted:    #71717a;

  --accent-base:   #ffffff;
  --accent-blue:   #ffffff;
  --accent-teal:   #f4f4f5;
  --accent-purple: #e4e4e7;
  --accent-green:  #4ade80;
  --accent-red:    #f87171;
  --accent-orange: #fb923c;

  --gradient-main: linear-gradient(135deg, #ffffff, #a1a1aa);
  --gradient-glow: radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.08), transparent 70%);

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;

  --shadow-sm: 0 2px 8px rgba(0,0,0,0.5);
  --shadow-md: 0 4px 20px rgba(0,0,0,0.6);
  --shadow-lg: 0 8px 40px rgba(0,0,0,0.8);
  --shadow-glow: 0 0 30px rgba(255,255,255,0.1);

  --transition: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  --font-display: 'Syne', sans-serif;
  --font-body:    'DM Sans', sans-serif;
}`;
css = css.replace(rootRegex, newRoot);

// 2. Adjust primary blue/purple RGBA to white RGBA globally
css = css.replace(/rgba\(59,130,246/g, 'rgba(255,255,255');
css = css.replace(/rgba\(139,92,246/g, 'rgba(255,255,255');
css = css.replace(/rgba\(13,17,23/g, 'rgba(5,5,5'); // old dark bg

// 3. Update main buttons to be explicitly white background with black text
css = css.replace(/\.btn-primary \{([^}]+)\}/, '.btn-primary { background: #ffffff; color: #000000; box-shadow: 0 4px 15px rgba(255,255,255,0.15); border: 1px solid #ffffff; }');
css = css.replace(/\.btn-connect \{([^}]+)\}/, '.btn-connect { background: #ffffff; color: #000000; border: 1px solid #ffffff; padding: 0.5rem 1.2rem; border-radius: 50px; font-weight: 600; font-size: 0.9rem; transition: opacity var(--transition), transform var(--transition); }');
css = css.replace(/\.btn-vote \{([^}]+)\}/, `.btn-vote {
  width: 100%;
  padding: 0.65rem;
  border-radius: var(--radius-md);
  border: none;
  font-weight: 600;
  font-size: 0.95rem;
  background: #ffffff;
  color: #000000;
  transition: all var(--transition);
  box-shadow: 0 4px 12px rgba(255,255,255,0.1);
}`);

// 4. Admin badge from gradient to stark black/white
css = css.replace(/\.admin-badge \{([^}]+)\}/, `.admin-badge {
  background: #ffffff;
  color: #000000;
  padding: 0.15rem 0.5rem;
  border-radius: 50px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}`);

// 5. Candidate Avatar
css = css.replace(/\.candidate-avatar \{([^}]+)\}/, `.candidate-avatar {
  width: 52px; height: 52px;
  border-radius: 50%;
  background: #2a2a2a;
  border: 1px solid #404040;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 800;
  color: white;
}`);

// 6. Winner Banner & Leading Banner
css = css.replace(/\.winner-banner \{([^}]+)\}/, `.winner-banner {
  background: rgba(255,255,255,0.05);
  border: 1px solid #ffffff;
  border-radius: var(--radius-lg);
  padding: 1rem 1.5rem;
  text-align: center;
  font-size: 1rem;
  color: #ffffff;
}`);

css = css.replace(/\.leading-banner \{([^}]+)\}/, `.leading-banner {
  background: rgba(255,255,255,0.05);
  border: 1px solid #ffffff;
  border-radius: var(--radius-md);
  padding: 0.75rem 1rem;
  font-size: 0.9rem;
  color: #ffffff;
}`);

css = css.replace(/\.winner-name \{([^}]+)\}/, `.winner-name { font-family: var(--font-display); font-size: 1.6rem; font-weight: 800; color: #ffffff; }`);
css = css.replace(/\.is-winner \.result-bar \{([^}]+)\}/, `.is-winner .result-bar { background: #ffffff; }`);
css = css.replace(/\.is-winner \{([^}]+)\}/, `.result-row.is-winner { border-color: #ffffff; background: rgba(255,255,255,0.05); }`);

// 7. Small fixes for .info-banner and .tx-* elements to maintain standard styling with new borders
console.log("Applying transformations...");

fs.writeFileSync(cssPath, css, 'utf8');
console.log("App.css updated successfully.");
