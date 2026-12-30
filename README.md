# BROTHERS DJ AND EVENT'S — Website

A responsive DJ/event booking website with a public catalogue, Supabase database, protected admin login, bookings dashboard, editable setups/categories/gallery and WhatsApp handoff.

## What is included

- Premium dark/neon responsive customer website.
- DJ setups, lighting and stage package catalogue.
- Event categories and gallery.
- Customer booking form.
- Supabase database and admin authentication.
- Admin dashboard to review/update booking status and manage setups, gallery, categories and business settings.
- WhatsApp click-to-chat booking notification fallback.
- Optional Supabase Edge Function for automatic WhatsApp Cloud API messages.

## 1. Create Supabase backend (free tier)

1. Open https://supabase.com and create a project.
2. Open **SQL Editor → New query**.
3. Copy all content from `supabase/schema.sql`, paste it and click **Run**.
4. Open **Project Settings → API** (or **Data API** depending on dashboard version).
5. Copy the Project URL and the `anon` / publishable public key.
6. Open `js/config.js` and replace:
   - `https://YOUR-PROJECT.supabase.co`
   - `YOUR_SUPABASE_ANON_PUBLIC_KEY`
7. Never paste the `service_role` key into website code.

## 2. Create the admin login

1. In Supabase open **Authentication → Users**.
2. Choose **Add user** / **Create new user**.
3. Enter the admin email and a strong password.
4. Use this account at `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/admin.html`.
5. Do not enable public sign-ups for this project. Create admin users yourself.

The admin portal is protected by Supabase email/password authentication. Only signed-in users can read bookings and manage content.

## 3. Publish on GitHub Pages

1. Create a new GitHub repository, for example `brothers-dj-events`.
2. Upload all files and folders from this project (keep the folder structure).
3. Go to repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your public site will be at:
   `https://YOUR-GITHUB-USERNAME.github.io/brothers-dj-events/`
7. Admin portal:
   `https://YOUR-GITHUB-USERNAME.github.io/brothers-dj-events/admin.html`

## 4. Configure your business details

1. Sign in at `/admin.html`.
2. Open **Settings**.
3. Add your contact phone, WhatsApp number and Instagram URL.
4. WhatsApp number must include country code, digits only, for India for example `91XXXXXXXXXX` (replace Xs with the actual number).
5. Save.

When a customer submits a booking, it is stored in Supabase. The website then opens WhatsApp with a pre-filled booking summary addressed to the admin number. The admin must tap **Send** in WhatsApp. This is a user-approved WhatsApp handoff, not a silent automatic message.

## 5. Automatic WhatsApp Cloud API notifications (optional)

For fully automatic notifications, Meta WhatsApp Cloud API credentials must be configured securely as Supabase Edge Function secrets. Do not put these secrets in `js/config.js`.

1. Create/configure a WhatsApp Business Platform app and obtain a permanent or long-lived access token, phone number ID, and approved message template if required by Meta.
2. Install Supabase CLI and log in: `supabase login`.
3. Link your project: `supabase link --project-ref YOUR_PROJECT_REF`.
4. Set secrets:
   ```bash
   supabase secrets set WHATSAPP_ACCESS_TOKEN=YOUR_TOKEN
   supabase secrets set WHATSAPP_PHONE_NUMBER_ID=YOUR_PHONE_NUMBER_ID
   supabase secrets set ADMIN_WHATSAPP_NUMBER=91XXXXXXXXXX
   ```
5. Deploy:
   ```bash
   supabase functions deploy notify-whatsapp
   ```
6. In `js/config.js`, set `WHATSAPP_FUNCTION_ENABLED: true`.
7. The included function fetches the booking using server credentials and sends a WhatsApp text message. Meta policies, recipient opt-in and template rules apply; free-form messages may only be allowed within an active customer-service window. If Meta requires a template, adapt the function payload to your approved template.

## 6. Add and manage photos

Admin portal → DJ setups / Gallery → Add item. You can either provide a public image URL or choose a JPG, PNG or WebP file in the upload field. Uploaded files are stored in the `dj-uploads` Supabase Storage bucket. The upload limit in the admin UI is 10 MB; ideally keep images under 2 MB for fast loading.

## 7. Important security notes

- `anon` / publishable key is designed to be public; Row Level Security (RLS) protects data.
- Never expose a Supabase `service_role` key or WhatsApp access token in frontend files.
- Disable public user sign-up and create admin accounts manually.
- Use a strong, unique admin password and enable MFA in Supabase if available.
- Customer booking form stores name, phone, event date and location. Treat this as personal data and only use it for handling bookings.
- The SQL policies permit anonymous booking inserts only with `pending` status; admins can read and update bookings.
- The initial website includes sample stock photos. Replace them with your own event photos and confirm you have permission to use each image.

## Troubleshooting

- **“Database is not connected”**: check URL and anon key in `js/config.js`.
- **No setups shown**: confirm the SQL ran successfully and `setups` rows are active.
- **Admin login fails**: create the user in Supabase Authentication and verify the password.
- **Booking submits but WhatsApp does not open**: check the admin WhatsApp number in Settings and allow pop-ups for the website.
- **Admin page is blank**: check browser console and confirm `js/config.js` loads before `js/admin.js`.

## Files

- `index.html` — public website
- `admin.html` — admin portal
- `css/style.css` — public styling
- `css/admin.css` — admin styling
- `js/config.js` — Supabase configuration
- `js/app.js` — public site and booking logic
- `js/admin.js` — admin login and management
- `supabase/schema.sql` — database schema, RLS policies, storage bucket and sample content
- `supabase/functions/notify-whatsapp/index.ts` — optional automatic WhatsApp function
