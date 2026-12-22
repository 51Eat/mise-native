#!/usr/bin/env node
// Opens a story on every simulator connected to the running workbench.
//   npm run story -- c6-button--pressed
//   npm run story -- --list
// Metro's port: RCT_METRO_PORT, default 8081.
const base = `http://127.0.0.1:${process.env.RCT_METRO_PORT || 8081}/__workbench`;
const arg = process.argv[2];

async function main() {
  if (!arg) {
    console.error('Usage: npm run story -- <story-id> | --list');
    process.exit(1);
  }
  if (arg === '--list') {
    const stories = await (await fetch(`${base}/stories`)).json();
    if (stories.length === 0) console.error('No stories yet: open the workbench on a simulator first.');
    for (const { id, title, name } of stories) console.log(`${id.padEnd(44)} ${title}/${name}`);
    return;
  }
  await fetch(`${base}/select`, { method: 'POST', body: arg });
}

main().catch((error) => {
  console.error(`Is the workbench running (npm start)? ${error.message}`);
  process.exit(1);
});
