/**
 * Script to Clear All Convex Tables
 * 
 * Run this script to clear all data from the database
 * Usage: node scripts/clear-database.js
 */

const { spawn } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n⚠️  WARNING: This will DELETE ALL DATA from your Convex database!');
console.log('This action cannot be undone.\n');

rl.question('Are you sure you want to continue? (yes/no): ', (answer) => {
  if (answer.toLowerCase() !== 'yes') {
    console.log('❌ Operation cancelled.');
    rl.close();
    process.exit(0);
  }

  console.log('\n🚀 Starting database cleanup...\n');

  // Run the Convex function to clear all tables
  const convexProcess = spawn('npx', [
    'convex',
    'run',
    'clearAllTables:clearAllTables',
    '{"confirmDelete": true}'
  ], {
    shell: true,
    stdio: 'inherit'
  });

  convexProcess.on('close', (code) => {
    if (code === 0) {
      console.log('\n✅ Database cleared successfully!');
      console.log('You can now start fresh with authentication.\n');
    } else {
      console.error('\n❌ Failed to clear database. Exit code:', code);
    }
    rl.close();
    process.exit(code);
  });

  convexProcess.on('error', (err) => {
    console.error('❌ Error running Convex command:', err);
    rl.close();
    process.exit(1);
  });
});