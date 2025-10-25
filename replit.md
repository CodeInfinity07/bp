# BetPro Sports Betting Platform

## Overview
BetPro is a professional sports betting platform offering real-time betting across Cricket, Tennis, Soccer, Horse Racing, and Greyhound. It features a hierarchical user management system (Owner → Admin → SuperMaster → Bettor) with distinct permissions, a dual-wallet system (Credit and Cash), real-time market odds, live betting, and comprehensive transaction tracking. The platform aims to provide a fast, data-dense, and user-friendly experience for sports betting.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes

**October 25, 2025 (Latest)**: Complete MySQL Migration
- **Database Migration**: Migrated entire project from PostgreSQL to MySQL
  - **Host**: 94.72.106.77 (external MySQL server)
  - **Database**: bet_pro
  - **Connection**: mysql2 connection pool with 10 connections
- **Schema Changes:**
  - Converted from pgTable to mysqlTable in shared/schema.ts
  - Changed username from TEXT to VARCHAR(255) for MySQL UNIQUE constraint compatibility
  - Updated phone and reference fields to VARCHAR
  - Changed UUID generation from PostgreSQL gen_random_uuid() to crypto.randomUUID()
- **Migration Scripts:**
  - Created server/migrate-mysql.ts: Manual table creation script (drizzle.config.ts locked to PostgreSQL)
  - Created server/seed-mysql.ts: Seed script for initial users
- **Database Schema:** All tables created successfully:
  - users (with hierarchical parent relationships)
  - wallets (dual Credit/Cash system)
  - transactions (full ledger with running balances)
  - events (sports events)
  - markets (betting markets, no FK to events for external API flexibility)
  - bets (no FK to events/markets for external API flexibility)
  - runners (market odds)
- **Seed Data:** Two users created - owner/password (Owner role), bettor_sanjay/password (Bettor role)
- **Testing:** E2E test passed - login, cricket matches, bet placement, all features functional with MySQL
- **Connection Updated:** server/db.ts now uses mysql2 pool instead of Neon PostgreSQL driver

**October 25, 2025**: User Dropdown Menu & Account Management Pages
- **User Dropdown Menu in Header:**
  - Username in header is now clickable with dropdown menu (ChevronDown icon)
  - Six menu options with icons: Statement, Result, Profit Loss, Bet History, Profile, Logout
  - Uses Shadcn DropdownMenu component with proper separators
- **New Pages Created:**
  - **Statement** (/statement): Wallet summary cards + transaction history table
  - **Bet History** (/bet-history): All bets with full details in table format
  - **Profit Loss** (/profit-loss): P/L summary cards + event-wise breakdown table
  - **Result** (/result): Settled bets only (won/lost) with result indicators
  - **Profile** (/profile): User information display + update password form
- **Backend Enhancements:**
  - POST /api/auth/change-password: Validates current password, hashes new password, updates database
  - storage.updateUserPassword() method added to IStorage interface and DatabaseStorage class
- **Routing:** Added 5 new protected routes to App.tsx (/statement, /result, /profit-loss, /bet-history, /profile)
- E2E test passed: All pages accessible, data displays correctly, navigation functional, logout works

**October 25, 2025**: Complete Bet Placement & Database Persistence
- Removed foreign key constraints on bets.eventId and bets.marketId for external API integration
- Fixed bet placement backend: removed strict Zod validation, manual field validation instead
- Complete betting flow working: login → cricket → match → place bet → database save → Open Bets display
- UI enhancements: black backgrounds on all headers, green active tabs, fancy markets grouped
- E2E test passed for complete betting workflow

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite.
- **UI Component System**: Shadcn/UI with Radix UI primitives and Tailwind CSS, utilizing a "new-york" style variant.
- **Design Philosophy**: Material Design adapted for betting, emphasizing data density, real-time clarity, and speed. Uses Inter font for UI and Roboto Mono for numerical data.
- **Routing**: Wouter for client-side routing with JWT-protected routes.
- **State Management**: TanStack Query for server state and caching; WebSocket client for live updates.
- **Key UI Patterns**: Role-based color coding, persistent sidebar, data-dense tables, real-time updates, responsive design.

### Backend Architecture
- **Runtime**: Node.js with Express.js for HTTP and WebSockets.
- **API Design**: RESTful API with JWT-based authentication.
- **Authentication Flow**: JWT token issued upon login, stored client-side, and validated by middleware on protected routes.
- **WebSocket Implementation**: Real-time bidirectional communication for odds updates, bet confirmations, and notifications.
- **Session Management**: Stateless JWT tokens.
- **Business Logic**: Separated from data access via `server/storage.ts`.

### Database Architecture
- **ORM**: Drizzle ORM with MySQL (mysql2 driver).
- **Database Server**: External MySQL server at 94.72.106.77, database: bet_pro.
- **Schema Design**:
    - **Users**: Hierarchical structure with `parentId`, roles (owner, admin, supermaster, bettor), `active` status, and `downlineShare` for commission.
    - **Wallets**: Dual system per user including `creditLimit`, `creditIssued`, `creditAvailable` for Credit Wallet, and `cashBalance`, `cashMaxWithdraw` for Cash Wallet. `Exposure` tracks at-risk funds.
    - **Transactions**: Full ledger with `balanceBefore` and `balanceAfter` for audit trails and types like deposit, withdraw, bet_placed.
    - **Events**: Sports events with `sportType`, live, and active statuses.
    - **Markets**: Betting markets within events with type and live odds.
    - **Bets**: Individual bet records with selection, odds, stake, potential win/loss, status, and settlement details.
- **Migration Strategy**: Drizzle Kit.

### Key Architectural Decisions
- **Dual Wallet System**: Manages credit (advance limit) and cash (real money) separately.
- **Hierarchical User Structure**: Self-referencing user table for multi-level relationships and downline share distribution.
- **Running Balance in Transactions**: Ensures audit trails and prevents race conditions.
- **WebSocket for Real-Time Updates**: Critical for live betting odds and reducing server load.
- **JWT Over Session Cookies**: Enables stateless, horizontally scalable authentication.
- **Vite Development Environment**: Provides HMR and optimized builds.
- **Monorepo with Shared Types**: Ensures type safety across client and server using a `/shared` directory.

## External Dependencies

### Database
- **MySQL**: External MySQL server (Host: 94.72.106.77) using mysql2 driver with connection pooling.

### Authentication
- **bcrypt**: Password hashing.
- **jsonwebtoken**: JWT generation and validation.

### UI Framework
- **Radix UI**: Headless component primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **Lucide React**: Icon library.

### Real-Time Communication
- **ws**: WebSocket library for Node.js.
- **Native WebSocket API**: Browser-side client.

### State Management
- **TanStack Query**: Server state management.

### Development Tools
- **TypeScript**: Type safety.
- **Vite**: Development server and bundler.
- **Drizzle Kit**: Database migration tool.
- **tsx**: TypeScript execution for Node.js.

### Date/Time Handling
- **date-fns**: Date manipulation.

### Form Management
- **React Hook Form**: Form state management.
- **@hookform/resolvers**: Zod integration for form validation.
- **Zod**: Schema validation for forms and APIs.

### Styling Utilities
- **clsx**: Conditional className utility.
- **tailwind-merge**: Intelligent Tailwind class merging.
- **class-variance-authority**: Component variant generation.