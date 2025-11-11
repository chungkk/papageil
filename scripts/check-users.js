/**
 * Script to check users in database
 * Run: node scripts/check-users.js
 */

const mongoose = require('mongoose');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/german-learning';

const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  name: String,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function checkUsers() {
  try {
    console.log('🔍 Kiểm tra Users trong Database\n');
    console.log('📡 Đang kết nối đến MongoDB...');

    await mongoose.connect(MONGODB_URI);
    console.log('✅ Đã kết nối thành công!\n');

    // Count users
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: 'admin' });
    const regularUsers = await User.countDocuments({ role: 'user' });

    console.log('📊 Thống kê Users:');
    console.log(`   Tổng số users: ${totalUsers}`);
    console.log(`   Admins: ${adminUsers}`);
    console.log(`   Users: ${regularUsers}\n`);

    if (totalUsers === 0) {
      console.log('❌ Chưa có user nào trong database!');
      console.log('💡 Tạo user mới tại: http://localhost:3000/register\n');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Get all users
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    console.log('👥 Danh sách Users:\n');
    console.log('─'.repeat(80));

    users.forEach((user, index) => {
      console.log(`\n${index + 1}. ${user.name}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🔑 Role: ${user.role}`);
      console.log(`   🆔 ID: ${user._id}`);
      console.log(`   📅 Tạo lúc: ${new Date(user.createdAt).toLocaleString('vi-VN')}`);
    });

    console.log('\n' + '─'.repeat(80));

    // Ask if want to make someone admin
    rl.question('\n❓ Bạn có muốn chuyển user nào thành admin không? (y/n): ', async (answer) => {
      if (answer.toLowerCase() === 'y') {
        rl.question('Nhập email của user: ', async (email) => {
          try {
            const user = await User.findOne({ email: email.trim() });

            if (!user) {
              console.log('❌ Không tìm thấy user với email này!');
            } else if (user.role === 'admin') {
              console.log('ℹ️  User này đã là admin rồi!');
            } else {
              user.role = 'admin';
              await user.save();
              console.log(`✅ Đã chuyển ${user.name} thành admin!`);
            }
          } catch (error) {
            console.error('❌ Lỗi:', error.message);
          }

          await mongoose.connection.close();
          console.log('\n✅ Đã đóng kết nối database');
          process.exit(0);
        });
      } else {
        await mongoose.connection.close();
        console.log('\n✅ Đã đóng kết nối database');
        process.exit(0);
      }
    });

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    process.exit(1);
  }
}

checkUsers();
