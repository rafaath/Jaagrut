const { generateKeyPairSync } = require('crypto');

// Generate RSA key pair
const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem'
  }
});

// Convert to single line for environment variable
const privateKeyOneLine = privateKey.replace(/\n/g, '\\n');

console.log('Generated JWT Keys for Convex Auth\n');
console.log('=================================\n');
console.log('Run this command to set the JWT_PRIVATE_KEY:\n');
console.log(`npx convex env set JWT_PRIVATE_KEY "${privateKeyOneLine}"`);
console.log('\n=================================\n');
console.log('Note: This will replace the existing invalid key.');