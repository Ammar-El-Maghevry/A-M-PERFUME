// Makes the ADMIN_PASSWORD_HASH value. Run: node scripts/admin-password.mjs
// The password is typed without being shown, and only its hash is printed.
import { randomBytes, scryptSync } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const MIN_LENGTH = 14;

/** Same format and normalisation as src/lib/server/session.ts. Colons, because .env files expand "$". */
export function hashPassword(password) {
  const [N, r, p] = [2 ** 15, 8, 3];
  const salt = randomBytes(16);
  const key = scryptSync(password.normalize('NFKC'), salt, 32, { N, r, p, maxmem: 256 * N * r });
  return ['scrypt', N, r, p, salt.toString('base64url'), key.toString('base64url')].join(':');
}

function ask(question) {
  const { stdin, stderr } = process;
  return new Promise((resolve) => {
    let value = '';
    stderr.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    const finish = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.off('data', onData);
      stderr.write('\n');
    };
    const onData = (chunk) => {
      for (const c of chunk) {
        if (c === '\u0003' || c === '\u0004') { finish(); process.exit(1); }
        if (c === '\r' || c === '\n') { finish(); resolve(value); return; }
        if (c === '\u007f' || c === '\b') value = [...value].slice(0, -1).join('');
        else if (c >= ' ') value += c;
      }
    };
    stdin.on('data', onData);
    stdin.resume();
  });
}

function stop(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

async function main() {
  if (!process.stdin.isTTY) stop('Run this in a terminal and type the password.');
  const password = await ask(`New admin password (${MIN_LENGTH} characters or more): `);
  if (password.length < MIN_LENGTH) stop('Too short.');
  if (password !== await ask('Type it again: ')) stop('The two passwords are different.');
  process.stdout.write(`${hashPassword(password)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
