import mysql from 'mysql2/promise';

async function migrate() {
  const connection = await mysql.createConnection({
    host: '94.72.106.77',
    user: 'betpro_user',
    password: 'THEDEEBEE@123!@#',
    database: 'bet_pro',
    port: 3306,
    multipleStatements: true
  });

  console.log('Connected to MySQL database');

  const createTablesSQL = `
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(36) PRIMARY KEY,
      username VARCHAR(255) NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role VARCHAR(20) NOT NULL,
      parent_id VARCHAR(36),
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      downline_share INT NOT NULL DEFAULT 0,
      phone VARCHAR(20),
      reference VARCHAR(255),
      notes TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- Wallets table
    CREATE TABLE IF NOT EXISTS wallets (
      id VARCHAR(36) PRIMARY KEY,
      user_id VARCHAR(36) NOT NULL,
      credit_limit DECIMAL(15, 2) NOT NULL DEFAULT 0,
      credit_issued DECIMAL(15, 2) NOT NULL DEFAULT 0,
      credit_available DECIMAL(15, 2) NOT NULL DEFAULT 0,
      cash_balance DECIMAL(15, 2) NOT NULL DEFAULT 0,
      cash_max_withdraw DECIMAL(15, 2) NOT NULL DEFAULT 0,
      exposure DECIMAL(15, 2) NOT NULL DEFAULT 0,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- Transactions table
    CREATE TABLE IF NOT EXISTS transactions (
      id VARCHAR(36) PRIMARY KEY,
      user_id VARCHAR(36) NOT NULL,
      type VARCHAR(20) NOT NULL,
      wallet_type VARCHAR(10) NOT NULL,
      amount DECIMAL(15, 2) NOT NULL,
      balance_before DECIMAL(15, 2) NOT NULL,
      balance_after DECIMAL(15, 2) NOT NULL,
      description TEXT NOT NULL,
      reference_id VARCHAR(36),
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- Events table
    CREATE TABLE IF NOT EXISTS events (
      id VARCHAR(36) PRIMARY KEY,
      name TEXT NOT NULL,
      sport_type VARCHAR(20) NOT NULL,
      start_time TIMESTAMP NOT NULL,
      is_live BOOLEAN NOT NULL DEFAULT FALSE,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- Markets table
    CREATE TABLE IF NOT EXISTS markets (
      id VARCHAR(36) PRIMARY KEY,
      event_id VARCHAR(36) NOT NULL,
      name TEXT NOT NULL,
      market_type VARCHAR(20) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'open',
      min_bet DECIMAL(10, 2) NOT NULL DEFAULT 100,
      max_bet DECIMAL(12, 2) NOT NULL DEFAULT 100000,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    -- Bets table
    CREATE TABLE IF NOT EXISTS bets (
      id VARCHAR(36) PRIMARY KEY,
      user_id VARCHAR(36) NOT NULL,
      event_id VARCHAR(100) NOT NULL,
      market_id VARCHAR(100) NOT NULL,
      selection_name TEXT NOT NULL,
      bet_type VARCHAR(10) NOT NULL,
      odds DECIMAL(8, 2) NOT NULL,
      stake DECIMAL(12, 2) NOT NULL,
      liability DECIMAL(15, 2) NOT NULL,
      potential_win DECIMAL(15, 2) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      settled_amount DECIMAL(15, 2),
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      settled_at TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- Runners table
    CREATE TABLE IF NOT EXISTS runners (
      id VARCHAR(36) PRIMARY KEY,
      market_id VARCHAR(36) NOT NULL,
      name TEXT NOT NULL,
      back_odds_1 DECIMAL(8, 2),
      back_odds_2 DECIMAL(8, 2),
      back_odds_3 DECIMAL(8, 2),
      lay_odds_1 DECIMAL(8, 2),
      lay_odds_2 DECIMAL(8, 2),
      lay_odds_3 DECIMAL(8, 2),
      status VARCHAR(20) NOT NULL DEFAULT 'active',
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (market_id) REFERENCES markets(id)
    );
  `;

  try {
    await connection.query(createTablesSQL);
    console.log('✅ All tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

migrate().catch(console.error);
