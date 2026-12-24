// Builds index.html (the owner's review page) from the research JSON files.
import {readFileSync, writeFileSync} from 'node:fs';

const DIR = new URL('.', import.meta.url);

function main() {
  const genres = readJson('genres.json');
  const roles = readJson('roles.json');
  const images = readJson('images.json');
  const questions = readJson('questions.json');
  const data = JSON.stringify({genres, roles, images, questions}).replace(/</g, '\\u003c');
  const html = readFileSync(new URL('template.html', DIR), 'utf8').replace('"__DATA__"', () => data);
  writeFileSync(new URL('index.html', DIR), html);
  console.log(`index.html: ${genres.genres.length} genres, ${roles.proposedRoles.length} roles`);
}

function readJson(name) {
  return JSON.parse(readFileSync(new URL(name, DIR), 'utf8'));
}

main();
