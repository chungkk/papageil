/**
 * Script to test MongoDB connection
 * Run: node scripts/test-db-connection.js
 */

require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

async function testConnection() {
  console.log('🔍 Kiểm tra kết nối MongoDB...\n');

  if (!MONGODB_URI) {
    console.error('❌ Lỗi: MONGODB_URI không được tìm thấy trong .env.local');
    console.log('💡 Hãy kiểm tra file .env.local có chứa MONGODB_URI\n');
    process.exit(1);
  }

  console.log('📡 Connection String:');
  // Mask password for security
  const maskedUri = MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
  console.log(`   ${maskedUri}\n`);

  try {
    console.log('⏳ Đang kết nối...');

    const startTime = Date.now();
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    const endTime = Date.now();

    console.log(`✅ Kết nối thành công! (${endTime - startTime}ms)\n`);

    // Get database info
    const db = mongoose.connection.db;
    const dbName = db.databaseName;

    console.log('📊 Thông tin Database:');
    console.log(`   Database Name: ${dbName}`);

    // List collections
    const collections = await db.listCollections().toArray();
    console.log(`   Collections: ${collections.length}`);

    if (collections.length > 0) {
      console.log('\n📁 Danh sách Collections:');
      for (const col of collections) {
        const count = await db.collection(col.name).countDocuments();
        console.log(`   - ${col.name}: ${count} documents`);
      }
    } else {
      console.log('\n⚠️  Database chưa có collection nào');
      console.log('💡 Tạo user đầu tiên tại: http://localhost:3000/register');
    }

    // Test write permission
    console.log('\n🔐 Kiểm tra quyền ghi...');
    try {
      const testCollection = db.collection('_test');
      await testCollection.insertOne({ test: true, timestamp: new Date() });
      await testCollection.deleteOne({ test: true });
      console.log('✅ Có quyền ghi vào database');
    } catch (error) {
      console.log('❌ Không có quyền ghi:', error.message);
    }

    // Server info
    const admin = db.admin();
    const serverInfo = await admin.serverStatus();

    console.log('\n🖥️  Server Info:');
    console.log(`   MongoDB Version: ${serverInfo.version}`);
    console.log(`   Uptime: ${Math.floor(serverInfo.uptime / 3600)} hours`);
    console.log(`   Connections: ${serverInfo.connections.current}/${serverInfo.connections.available}`);

    console.log('\n✅ Tất cả kiểm tra đều PASS!');
    console.log('🎉 Database đã sẵn sàng sử dụng!\n');

  } catch (error) {
    console.error('\n❌ Lỗi kết nối:\n');

    if (error.name === 'MongoServerSelectionError') {
      console.error('   Không thể kết nối đến MongoDB server');
      console.error('\n💡 Các nguyên nhân có thể:');
      console.error('   1. Connection string không đúng');
      console.error('   2. Username/Password sai');
      console.error('   3. IP address chưa được whitelist trong MongoDB Atlas');
      console.error('   4. Network bị chặn (firewall, VPN)');
      console.error('\n🔧 Giải pháp:');
      console.error('   1. Kiểm tra MONGODB_URI trong .env.local');
      console.error('   2. Vào MongoDB Atlas → Network Access');
      console.error('   3. Add IP Address hoặc allow 0.0.0.0/0 (cho development)');
    } else if (error.name === 'MongoParseError') {
      console.error('   Connection string không đúng format');
      console.error('\n💡 Format đúng:');
      console.error('   mongodb+srv://username:password@cluster.mongodb.net/dbname');
    } else {
      console.error('   ' + error.message);
    }

    console.error('\n📚 Chi tiết lỗi:');
    console.error(error);

    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Đã đóng kết nối\n');
  }
}

testConnection();
