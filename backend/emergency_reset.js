const db = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function emergencyReset() {
  try {
    console.log('🚨 STARTING EMERGENCY PASSWORD RESET 🚨');
    
    const [users] = await db.query('SELECT id, username, role FROM users');
    console.log(`Found ${users.length} users. Resetting all...`);

    for (const user of users) {
      let password = 'Dealer@2026'; // Default
      if (user.role === 'admin') password = 'Admin@2026';
      if (user.role === 'campaign_team') password = 'Swetha@2026';
      if (user.role === 'dse') password = 'Dse@123';

      const hash = await bcrypt.hash(password, 10);
      await db.query(
        'UPDATE users SET password_hash = ?, is_active = TRUE WHERE id = ?',
        [hash, user.id]
      );
      console.log(` ✅ Reset: ${user.username} (${user.role}) -> ${password}`);
    }

    console.log('\n🎉 ALL USERS HAVE BEEN RESET AND ACTIVATED.');
    console.log('Please push this change and run "node emergency_reset.js" on your server.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Reset failed:', err.message);
    process.exit(1);
  }
}

emergencyReset();
