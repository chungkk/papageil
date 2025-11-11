/**
 * Script to convert an existing user to admin
 * Run: node scripts/convert-to-admin.js <email>
 */

require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

async function convertToAdmin(email) {
  console.log('🔄 Converting user to admin...\n');

  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI not found in .env.local');
    process.exit(1);
  }

  if (!email) {
    console.error('❌ Please provide an email address');
    console.log('Usage: node scripts/convert-to-admin.js <email>');
    console.log('\nExample:');
    console.log('  node scripts/convert-to-admin.js chung@chung.info\n');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to database\n');

    // Use native MongoDB driver
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Find user
    const user = await usersCollection.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      console.error(`❌ User not found: ${email}`);
      console.log('\n📋 Available users:');
      const allUsers = await usersCollection.find({}).toArray();
      allUsers.forEach((u, i) => {
        console.log(`   ${i + 1}. ${u.email} (${u.name})`);
      });
      console.log();
      process.exit(1);
    }

    // Check if already admin
    if (user.role === 'admin') {
      console.log(`ℹ️  User ${email} is already an admin\n`);
      process.exit(0);
    }

    // Update to admin
    const result = await usersCollection.updateOne(
      { _id: user._id },
      { $set: { role: 'admin' } }
    );

    if (result.modifiedCount === 1) {
      console.log('✅ User converted to admin successfully!\n');
      console.log('👤 User Details:');
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: admin`);
      console.log(`   ID: ${user._id}\n`);

      console.log('🎉 You can now login with this account to access admin panel!');
      console.log('🔗 Admin Dashboard: http://localhost:3000/admin\n');
    } else {
      console.error('❌ Failed to update user role\n');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

// Get email from command line argument
const email = process.argv[2];
convertToAdmin(email);
