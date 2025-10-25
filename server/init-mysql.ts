import { pool } from './db';
import { randomUUID } from 'crypto';
import bcrypt from 'bcrypt';

async function initializeDatabase() {
  try {
    console.log('Creating database tables...');
    
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        username TEXT NOT NULL,
        password TEXT NOT NULL,
        role VARCHAR(20) NOT NULL,
        parent_id VARCHAR(36),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_username (username(255))
      )
    `);

    // Create wallets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS wallets (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        credit_limit DECIMAL(15,2) NOT NULL DEFAULT 0,
        credit_issued DECIMAL(15,2) NOT NULL DEFAULT 0,
        credit_available DECIMAL(15,2) NOT NULL DEFAULT 0,
        cash_balance DECIMAL(15,2) NOT NULL DEFAULT 0,
        cash_max_withdraw DECIMAL(15,2) NOT NULL DEFAULT 0,
        exposure DECIMAL(15,2) NOT NULL DEFAULT 0,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Create transactions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        type VARCHAR(20) NOT NULL,
        wallet_type VARCHAR(10) NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        balance_before DECIMAL(15,2) NOT NULL,
        balance_after DECIMAL(15,2) NOT NULL,
        description TEXT NOT NULL,
        reference_id VARCHAR(36),
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Create events table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id VARCHAR(36) PRIMARY KEY,
        name TEXT NOT NULL,
        sport_type VARCHAR(20) NOT NULL,
        start_time TIMESTAMP NOT NULL,
        is_live BOOLEAN NOT NULL DEFAULT FALSE,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create markets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS markets (
        id VARCHAR(36) PRIMARY KEY,
        event_id VARCHAR(36) NOT NULL,
        name TEXT NOT NULL,
        market_type VARCHAR(20) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'open',
        min_bet DECIMAL(10,2) NOT NULL DEFAULT 100,
        max_bet DECIMAL(12,2) NOT NULL DEFAULT 100000,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id)
      )
    `);

    // Create runners table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS runners (
        id VARCHAR(36) PRIMARY KEY,
        market_id VARCHAR(36) NOT NULL,
        name TEXT NOT NULL,
        back_odds_1 DECIMAL(8,2),
        back_odds_2 DECIMAL(8,2),
        back_odds_3 DECIMAL(8,2),
        lay_odds_1 DECIMAL(8,2),
        lay_odds_2 DECIMAL(8,2),
        lay_odds_3 DECIMAL(8,2),
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (market_id) REFERENCES markets(id)
      )
    `);

    // Create bets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bets (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        event_id VARCHAR(36) NOT NULL,
        market_id VARCHAR(36) NOT NULL,
        selection_name TEXT NOT NULL,
        bet_type VARCHAR(10) NOT NULL,
        odds DECIMAL(8,2) NOT NULL,
        stake DECIMAL(12,2) NOT NULL,
        liability DECIMAL(15,2) NOT NULL,
        potential_win DECIMAL(15,2) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        settled_amount DECIMAL(15,2),
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        settled_at TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (event_id) REFERENCES events(id),
        FOREIGN KEY (market_id) REFERENCES markets(id)
      )
    `);

    console.log('Database tables created successfully!');
    
    // Create owner account
    const userId = randomUUID();
    const walletId = randomUUID();
    const hashedPassword = await bcrypt.hash('password', 10);
    
    // Check if owner already exists
    const [existingUser] = await pool.query('SELECT id FROM users WHERE username = ?', ['owner']);
    
    if ((existingUser as any[]).length === 0) {
      await pool.query(
        'INSERT INTO users (id, username, password, role, parent_id, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, 'owner', hashedPassword, 'owner', null, true]
      );
      
      await pool.query(
        'INSERT INTO wallets (id, user_id, credit_limit, cash_balance, cash_max_withdraw) VALUES (?, ?, ?, ?, ?)',
        [walletId, userId, '100000.00', '50000.00', '50000.00']
      );
      
      console.log('✓ Owner account created');
      console.log('  Username: owner');
      console.log('  Password: password');
    } else {
      console.log('✓ Owner account already exists');
    }
    
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

initializeDatabase()
  .then(() => {
    console.log('\n✓ Database initialized successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });
