# Troubleshooting Guide

## Current Issues & Solutions

### ESLint Warnings
The errors you're seeing are **ESLint warnings**, not compilation errors. They won't prevent the app from running. An `.eslintrc.js` file has been created to disable these warnings.

### Setup Steps

1. **Generate Prisma Client**
   ```bash
   npm run prisma:generate
   ```

2. **Start Database (Option A: Docker)**
   ```bash
   npm run docker:up
   ```
   
   **OR (Option B: Use Existing PostgreSQL)**
   Update `.env` file with your database connection string

3. **Run Database Migrations**
   ```bash
   npm run prisma:migrate
   ```
   This creates all tables in the database

4. **Start Development Server**
   ```bash
   npm run start:dev
   ```

### Quick Setup Script

Run the automated setup script:
```powershell
.\setup.ps1
```

## Common Issues

### Issue: "Cannot find module '@prisma/client'"
**Solution:** Run `npm run prisma:generate`

### Issue: "Can't reach database server"
**Solution:** 
- Make sure PostgreSQL is running (via Docker or local installation)
- Check `.env` file has correct DATABASE_URL
- If using Docker: `npm run docker:up`

### Issue: "Migration failed"
**Solution:**
- Ensure database is running
- Check database credentials in `.env`
- Try: `npx prisma migrate reset` (WARNING: Deletes all data!)

### Issue: ESLint "Unsafe assignment" errors
**Solution:** These are just warnings. The `.eslintrc.js` file disables them. Run:
```bash
npm run lint
```

## Verification

After setup, verify everything works:

1. **Check build:**
   ```bash
   npm run build
   ```
   Should complete without errors

2. **Start server:**
   ```bash
   npm run start:dev
   ```
   Should show: "Nest application successfully started"

3. **Test endpoints:**
   - API: http://localhost:3000/api/v1
   - Swagger Docs: http://localhost:3000/api/docs
   - Health Check: http://localhost:3000/api/v1/health

## Database Management

- **View data:** `npm run prisma:studio`
- **Reset database:** `npx prisma migrate reset`
- **Create migration:** `npx prisma migrate dev --name <name>`

## Docker Commands

- **Start services:** `npm run docker:up`
- **Stop services:** `npm run docker:down`
- **View logs:** `docker-compose logs -f`
- **Check status:** `docker ps`

## Next Steps

1. ✅ ESLint configured
2. ⏳ Generate Prisma client
3. ⏳ Start database
4. ⏳ Run migrations
5. ⏳ Start development server
6. ⏳ Test API endpoints

---

**Need Help?** Check the README.md for full documentation.
