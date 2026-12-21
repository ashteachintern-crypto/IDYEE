# Google Play Store Release Checklist (IDYEE)

## 1. Deploy PostgreSQL + Backend API
1. Provision a managed **PostgreSQL 16** database (e.g. Supabase, Neon, Railway, Render, or AWS RDS).
2. Deploy `backend/` over **HTTPS** using `backend/Dockerfile` or Node.js host (`npm run build && npm start`).
3. Set production environment variables:
   - `NODE_ENV=production`
   - `DATABASE_URL=<postgres connection string>`
   - `JWT_SECRET=<random 32+ character secret>`
   - `CORS_ORIGIN=<allowed web origins or specific domains>`
   - `OTP_DEV_MODE=false` (and wire SMS/Email provider such as MSG91/Twilio + SES/Resend)
4. Run migrations on the production DB:
   ```powershell
   npx prisma migrate deploy
   ```

## 2. Configure Expo / EAS Build
1. Link this project to your Expo account:
   ```powershell
   cd mobile
   eas login
   eas init
   ```
   This fills `expo.extra.eas.projectId` in `mobile/app.json`.
2. Update `EXPO_PUBLIC_API_URL` in `mobile/eas.json` (`build.production.env`) to your HTTPS API URL (e.g. `https://api.yourdomain.com/api`).
3. Replace `mobile/assets/*.png` with your final designer-approved branding if desired (current generated icons are valid 1024×1024 Play Store–ready placeholders).

## 3. Build `.aab` for Google Play Console
- **Preview APK (direct sideload testing on Android):**
  ```powershell
  eas build --platform android --profile preview
  ```
- **Production Android App Bundle (`.aab` for Play Store):**
  ```powershell
  eas build --platform android --profile production
  ```

## 4. Google Play Console Setup
1. Create app **IDYEE** (`com.idyee.app`) in Google Play Console.
2. Host [PRIVACY_POLICY.md](PRIVACY_POLICY.md) at a public HTTPS URL and enter it in **App Content → Privacy Policy**.
3. Complete the **Data Safety** form disclosing:
   - Personal info: Name, Email address, Phone number (account & entry logs)
   - Location: Approximate/Precise location (only when Admin pins organization address)
   - Camera / QR scanning (not stored on servers)
   - Encryption in transit: Yes (HTTPS)
4. Upload screenshots (phone + optional 7"/10" tablet), feature graphic (1024×500), short description, and full description.
5. Roll out first to **Internal Testing**, test real QR scanning + backend entry/exit + event approvals on physical Android devices, then promote to Closed Testing / Production.
