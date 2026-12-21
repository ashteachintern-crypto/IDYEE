# IDYEE Privacy Policy (Draft — Customize Before Play Store Submission)

Last updated: December 21, 2026

IDYEE ("we", "our", "us") provides a QR-based gate and event entry management application for colleges, residential societies, offices, libraries, and visitors.

## Data We Collect
- **Account & Profile Data:** Organization name, address, contact person name, email address, mobile number, and individual visitor/student name, mobile number, and city/location.
- **Entry & Event Records:** Gate check-in/check-out timestamps, custom gate fields configured by the organization (e.g., Company Name, Vehicle Number, Parcel ID), and event registration details submitted by participants.
- **Camera Permission:** Used solely in real time to scan gate and event QR codes. No photos or videos are recorded unless an organization explicitly enables optional photo capture in a future release.
- **Location Permission:** Used solely when an organization Admin chooses to capture GPS coordinates to pin their campus address during registration.

## How We Use Data
- Authenticate admins, gate guards, event admins, and visitors.
- Record verified campus gate entries/exits and event participation.
- Generate downloadable CSV reports for authorized organization admins.

## Security & Retention
- Passwords are hashed using bcrypt.
- API communication uses HTTPS in production with role-based JWT authorization.
- Data is stored in PostgreSQL managed by the deploying organization/platform operator.

## Contact & Deletion Requests
Replace this section with your official support email, website URL, and data deletion instructions before submitting to Google Play Console.
