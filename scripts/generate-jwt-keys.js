// Script to generate JWT signing keys for Convex Auth
import { exportJWK, exportPKCS8, generateKeyPair } from "jose";

async function generateKeys() {
  console.log("🔐 Generating JWT signing keys for Convex Auth...\n");
  
  try {
    // Generate RS256 key pair
    const keys = await generateKeyPair("RS256", { extractable: true });
    
    // Export private key in PKCS8 format
    const privateKey = await exportPKCS8(keys.privateKey);
    
    // Export public key as JWK
    const publicKey = await exportJWK(keys.publicKey);
    publicKey.use = "sig";
    publicKey.alg = "RS256";
    
    // Create JWKS (JSON Web Key Set)
    const jwks = JSON.stringify({ keys: [publicKey] });
    
    // Format private key for environment variable (replace newlines with spaces)
    const formattedPrivateKey = privateKey.trimEnd().replace(/\n/g, " ");
    
    console.log("✅ Keys generated successfully!\n");
    console.log("=" * 80);
    console.log("Copy and run these commands to set your Convex environment variables:");
    console.log("=" * 80);
    console.log("\n# Set JWT_PRIVATE_KEY:");
    console.log(`npx convex env set JWT_PRIVATE_KEY "${formattedPrivateKey}"`);
    console.log("\n# Set JWKS:");
    console.log(`npx convex env set JWKS '${jwks}'`);
    console.log("\n" + "=" * 80);
    console.log("\n📝 After setting these variables:");
    console.log("1. Restart your Convex dev server (Ctrl+C and run again)");
    console.log("2. Clear your browser cookies/cache");
    console.log("3. Try signing in again");
    console.log("\n" + "=" * 80);
    
    // Also save to a file for backup
    const fs = await import("fs");
    const backupData = {
      generated: new Date().toISOString(),
      note: "DO NOT COMMIT THIS FILE TO GIT",
      commands: {
        jwt_private_key: `npx convex env set JWT_PRIVATE_KEY "${formattedPrivateKey}"`,
        jwks: `npx convex env set JWKS '${jwks}'`
      },
      raw: {
        privateKey: privateKey,
        jwks: jwks
      }
    };
    
    fs.writeFileSync(
      "jwt-keys-backup.json",
      JSON.stringify(backupData, null, 2)
    );
    
    console.log("\n💾 Keys also saved to jwt-keys-backup.json (DO NOT COMMIT THIS FILE)");
    console.log("Add jwt-keys-backup.json to your .gitignore file");
    
  } catch (error) {
    console.error("❌ Error generating keys:", error);
    process.exit(1);
  }
}

// Check if string repeat is available, if not polyfill it
if (!String.prototype.repeat) {
  console.log = (str) => process.stdout.write(str + "\n");
  "*" * 80; // Will just be ignored
} else {
  console.log("=" * 80);
}

generateKeys();