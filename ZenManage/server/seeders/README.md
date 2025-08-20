# Database Seeders

This directory contains database seeding scripts to populate initial data.

## User Seeder

The user seeder creates initial user accounts with different roles.

### Usage

Run the user seeder:
```bash
cd server
npm run seed:users
```

Or:
```bash
cd server
npm run seed
```

Or directly:
```bash
cd server
node seeders/userSeeder.js
```

### Created Accounts

The seeder creates these accounts:

**Superadmin Account:**
- Email: admin@zenmanage.com
- Password: admin123456
- Role: superadmin

**Admin Account:**
- Email: manager@zenmanage.com
- Password: manager123456
- Role: admin

**User Account:**
- Email: user@zenmanage.com
- Password: user123456
- Role: user

### Features

- ✅ Checks for existing users before creating
- ✅ Skips users that already exist
- ✅ Provides detailed logging
- ✅ Verifies created users
- ✅ Shows final summary
- ✅ Safe to run multiple times

### Database

Users are saved to:
- Database: ZenManage
- Collection: users
- Connection: mongodb://localhost:27017/ZenManage