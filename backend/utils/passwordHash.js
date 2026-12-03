const crypto = require('crypto');

/**
 * Hash da senha do painel com scrypt. Formato de ADMIN_PASSWORD_HASH:
 * scrypt:<sal em hex>:<hash em hex>. Sem dependência da configuração, para o
 * script `npm run admin:hash-password` rodar mesmo sem .env.
 */
const KEYLEN = 64;
const OPTIONS = { N: 16384, r: 8, p: 1 };

const scrypt = (password, salt) => new Promise((resolve, reject) => {
    crypto.scrypt(String(password), salt, KEYLEN, OPTIONS, (error, key) => (error ? reject(error) : resolve(key)));
});

const hashPassword = async (password) => {
    const salt = crypto.randomBytes(16);
    const key = await scrypt(password, salt);
    return `scrypt:${salt.toString('hex')}:${key.toString('hex')}`;
};

const parseStoredHash = (stored) => {
    const [scheme, saltHex, keyHex, extra] = String(stored || '').split(':');
    if (scheme !== 'scrypt' || extra !== undefined
        || !/^[0-9a-f]{32}$/i.test(saltHex || '') || !/^[0-9a-f]{128}$/i.test(keyHex || '')) {
        return null;
    }
    return { salt: Buffer.from(saltHex, 'hex'), key: Buffer.from(keyHex, 'hex') };
};

// Usado quando o usuário está errado: a resposta leva o mesmo tempo de quando
// só a senha está errada, para não revelar qual dos dois falhou.
const DUMMY_HASH = { salt: Buffer.alloc(16, 7), key: Buffer.alloc(KEYLEN, 7) };

/** Compara em tempo constante. `stored` é o resultado de parseStoredHash. */
const matchesHash = async (password, stored) => {
    const target = stored || DUMMY_HASH;
    const key = await scrypt(password, target.salt);
    return crypto.timingSafeEqual(key, target.key) && Boolean(stored);
};

module.exports = { hashPassword, parseStoredHash, matchesHash };
