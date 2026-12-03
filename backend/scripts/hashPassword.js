/**
 * Gera o valor de ADMIN_PASSWORD_HASH para o login da página /admin.
 *
 *   npm run admin:hash-password
 *
 * A senha é digitada sem aparecer na tela (e não fica no histórico do
 * terminal). Copie a linha que o script mostra para o .env e para as
 * variáveis de ambiente da Vercel.
 */
const readline = require('readline');
const { hashPassword } = require('../utils/passwordHash');

const MIN_LENGTH = 10;

const ask = (question) => new Promise((resolve) => {
    const input = process.stdin;

    // Sem terminal (ex.: senha vinda de um pipe), só lê a primeira linha.
    if (!input.isTTY) {
        const rl = readline.createInterface({ input });
        rl.once('line', (line) => {
            rl.close();
            resolve(line);
        });
        return;
    }

    process.stdout.write(question);
    let value = '';
    input.setRawMode(true);
    input.resume();
    input.setEncoding('utf8');

    const onData = (char) => {
        if (char === '\u0003') { // Ctrl+C
            process.stdout.write('\n');
            process.exit(130);
        }
        if (char === '\r' || char === '\n' || char === '\u0004') {
            input.setRawMode(false);
            input.pause();
            input.removeListener('data', onData);
            process.stdout.write('\n');
            resolve(value);
            return;
        }
        if (char === '\u007f' || char === '\b') {
            value = value.slice(0, -1);
            return;
        }
        value += char;
    };

    input.on('data', onData);
});

const run = async () => {
    const password = await ask('Nova senha do painel: ');
    if (password.length < MIN_LENGTH) {
        console.error(`\n❌ Use pelo menos ${MIN_LENGTH} caracteres.`);
        process.exitCode = 1;
        return;
    }

    if (process.stdin.isTTY) {
        const confirmation = await ask('Repita a senha: ');
        if (confirmation !== password) {
            console.error('\n❌ As senhas não são iguais.');
            process.exitCode = 1;
            return;
        }
    }

    const hash = await hashPassword(password);
    console.log('\nCopie esta linha para o .env e para as variáveis de ambiente da Vercel:\n');
    console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
};

run();
