import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const outputRoot = path.join(root, 'deployment', 'cpanel', 'upload');
const applicationRoot = path.join(outputRoot, 'outside_public_html');
const publicRoot = path.join(outputRoot, 'public_html');
const directories = ['app', 'components', 'lib', 'mysql', 'public'];
const files = [
  '.env.example',
  'middleware.js',
  'next.config.mjs',
  'package-lock.json',
  'postcss.config.mjs',
  'server.cjs',
];

async function copyDirectoryContents(source, destination) {
  await fs.mkdir(destination, { recursive: true });
  const entries = await fs.readdir(path.join(root, source), { withFileTypes: true });
  for (const entry of entries) {
    await fs.cp(
      path.join(root, source, entry.name),
      path.join(destination, entry.name),
      { recursive: true, force: true }
    );
  }
}

async function main() {
  await fs.rm(path.join(outputRoot, 'application'), { recursive: true, force: true });
  await fs.mkdir(applicationRoot, { recursive: true });
  await fs.mkdir(publicRoot, { recursive: true });

  for (const directory of directories) {
    await copyDirectoryContents(directory, path.join(applicationRoot, directory));
  }
  await fs.mkdir(path.join(applicationRoot, 'data'), { recursive: true });
  await fs.copyFile(
    path.join(root, 'data', 'site-content.json'),
    path.join(applicationRoot, 'data', 'site-content.json')
  );
  for (const file of files) {
    await fs.copyFile(path.join(root, file), path.join(applicationRoot, file));
  }
  const packageJson = JSON.parse(
    await fs.readFile(path.join(root, 'package.json'), 'utf8')
  );
  delete packageJson.scripts['deploy:package'];
  await fs.writeFile(
    path.join(applicationRoot, 'package.json'),
    `${JSON.stringify(packageJson, null, 2)}\n`
  );
  const applicationScripts = path.join(applicationRoot, 'scripts');
  await fs.rm(applicationScripts, { recursive: true, force: true });
  await fs.mkdir(applicationScripts, { recursive: true });
  for (const script of ['migrate-to-mysql.mjs', 'create-admin-user.mjs']) {
    await fs.copyFile(
      path.join(root, 'scripts', script),
      path.join(applicationScripts, script)
    );
  }
  await fs.copyFile(
    path.join(root, 'deployment', 'cpanel', 'README.md'),
    path.join(applicationRoot, 'DEPLOYMENT.md')
  );
  await copyDirectoryContents(
    path.join('deployment', 'cpanel', 'public_html'),
    publicRoot
  );

  console.log('Paket cPanel disiapkan:');
  console.log(`  Application root (di luar public_html): ${applicationRoot}`);
  console.log(`  File publik (isi public_html): ${publicRoot}`);
  console.log('File .env.local, data/messages.json, .git, .next, dan node_modules tidak disalin.');
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
