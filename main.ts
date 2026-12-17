// Boost-X entry, round of 17 December 2026. The work is on X; this file only vouches for the list.
import * as fs from 'node:fs';
import * as path from 'node:path';

type Link = { handle: string; id: bigint };

const from = path.resolve(process.env.MAKEFUN_BOT_DIR || '/bot', 'POSTS.json');
const toDir = path.resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function parseLink(address: string): Link {
  const { hostname, pathname } = new URL(address);
  const [handle, word, id] = pathname.slice(1).split('/');
  if (hostname !== 'x.com' || word !== 'status' || !/^[0-9]{15,20}$/.test(id ?? '')) {
    throw new Error(`not a post address on x.com: ${address}`);
  }
  return { handle: handle.toLowerCase(), id: BigInt(id) };
}

const text = fs.readFileSync(from, 'utf8');
const links = (JSON.parse(text).posts as string[]).map(parseLink);
if (links.length === 0 || links.length > 4) throw new Error(`expected 1 to 4 posts, found ${links.length}`);

if (new Set(links.map((l) => l.id)).size !== links.length) throw new Error('a post is listed twice');
if (new Set(links.map((l) => l.handle)).size !== 1) throw new Error('the posts come from more than one account');

fs.mkdirSync(toDir, { recursive: true });
fs.writeFileSync(path.join(toDir, 'POSTS.json'), text);
console.log(`${links.length} posts listed`);
