import tls from 'node:tls';
import net from 'node:net';

function sanitizeHeader(v: string): string {
  return v.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Lightweight zero-dependency SMTP client (supports direct TLS on port 465 and STARTTLS on port 587).
 * Works cleanly in Vercel Node.js serverless runtime without heavy mail packages.
 */
export async function sendSmtpMail(opts: {
  host: string;
  port: number;
  secure?: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const { host, port, user, pass, from, to, subject, html, text } = opts;
  const useImplicitTls = opts.secure ?? port === 465;

  let socket: net.Socket | tls.TLSSocket = useImplicitTls
    ? tls.connect({ host, port, servername: host })
    : net.connect({ host, port });

  socket.setTimeout(15000);

  let buffer = '';
  let waiter: ((line: string) => void) | null = null;
  let rejecter: ((err: Error) => void) | null = null;

  const attachListeners = (sock: net.Socket | tls.TLSSocket) => {
    sock.on('data', (chunk: Buffer) => {
      buffer += chunk.toString('utf8');
      while (true) {
        const idx = buffer.indexOf('\n');
        if (idx === -1) break;
        const line = buffer.slice(0, idx).replace(/\r$/, '');
        buffer = buffer.slice(idx + 1);
        // SMTP multiline responses have '-' at index 3; final response line has ' ' or end-of-line
        if (/^\d{3}(?!-)/.test(line) && waiter) {
          const resolve = waiter;
          waiter = null;
          rejecter = null;
          resolve(line);
        }
      }
    });
    sock.once('error', (err) => {
      if (rejecter) {
        const rej = rejecter;
        waiter = null;
        rejecter = null;
        rej(err);
      }
    });
    sock.once('timeout', () => {
      sock.destroy();
      if (rejecter) {
        const rej = rejecter;
        waiter = null;
        rejecter = null;
        rej(new Error('SMTP connection timed out'));
      }
    });
  };

  attachListeners(socket);

  const readResp = (): Promise<string> =>
    new Promise((resolve, reject) => {
      waiter = resolve;
      rejecter = reject;
    });

  const sendCmd = async (cmd: string, expectedPrefix: string): Promise<string> => {
    const p = readResp();
    socket.write(`${cmd}\r\n`);
    const resp = await p;
    if (!resp.startsWith(expectedPrefix)) {
      throw new Error(`SMTP ${cmd.split(' ')[0]} failed: ${resp}`);
    }
    return resp;
  };

  try {
    const greeting = await readResp();
    if (!greeting.startsWith('220')) {
      throw new Error(`SMTP greeting failed: ${greeting}`);
    }

    await sendCmd(`EHLO campus-hub.local`, '250');

    if (!useImplicitTls) {
      await sendCmd('STARTTLS', '220');
      buffer = '';
      socket.removeAllListeners('data');
      socket.removeAllListeners('error');
      socket.removeAllListeners('timeout');
      socket = await new Promise<tls.TLSSocket>((resolve, reject) => {
        const upgraded = tls.connect(
          { socket: socket as net.Socket, servername: host },
          () => resolve(upgraded)
        );
        upgraded.once('error', reject);
      });
      socket.setTimeout(15000);
      attachListeners(socket);
      await sendCmd(`EHLO campus-hub.local`, '250');
    }

    await sendCmd('AUTH LOGIN', '334');
    await sendCmd(Buffer.from(user, 'utf8').toString('base64'), '334');
    await sendCmd(Buffer.from(pass, 'utf8').toString('base64'), '235');

    await sendCmd(`MAIL FROM:<${sanitizeHeader(user)}>`, '250');
    await sendCmd(`RCPT TO:<${sanitizeHeader(to)}>`, '250');
    await sendCmd('DATA', '354');

    const boundary = `ika_bnd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const encodedSubject = `=?UTF-8?B?${Buffer.from(sanitizeHeader(subject), 'utf8').toString('base64')}?=`;
    const bodyLines = [
      `From: ${sanitizeHeader(from)}`,
      `To: <${sanitizeHeader(to)}>`,
      `Subject: ${encodedSubject}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(text, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n'),
      '',
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(html, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n'),
      '',
      `--${boundary}--`,
      '.',
    ].join('\r\n');

    const dataResp = readResp();
    socket.write(`${bodyLines}\r\n`);
    const finalResp = await dataResp;
    if (!finalResp.startsWith('250')) {
      throw new Error(`SMTP DATA rejected: ${finalResp}`);
    }

    try {
      await sendCmd('QUIT', '221');
    } catch {}
  } finally {
    try {
      socket.destroy();
    } catch {}
  }
}
