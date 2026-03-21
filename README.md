# GCIA Portal — Admin Dashboard

## What This Is
GCIA Developer Portal + Admin Dashboard for the Calculation Rules Engine.
- **Public portal**: Landing page, API Reference, Playground, Pricing, Dashboard
- **Admin dashboard**: Rules Browser, Change Log, Audit Trail, Test Runner, Database Stats

## Step-by-Step Upload Instructions

### Step 1: Create Admin User in Supabase
1. Go to https://supabase.com/dashboard/project/kuxghlzfttegkfuvcyhh
2. Click **Authentication** in the left sidebar
3. Click **Users** tab
4. Click **Add User** → **Create New User**
5. Email: `mikezinboxx@gmail.com`
6. Password: choose something secure (you'll use this to login)
7. Click **Create User**

### Step 2: Upload Files to GitHub
1. Go to https://github.com/Mikezinboxx/gcia-portal
2. Before uploading, you need to copy your existing `src/App.jsx` content:
   - Click on `src` folder → click on `App.jsx`
   - Click the **Raw** button (top right of the code)
   - Select All (Ctrl+A) and Copy (Ctrl+C)
   - Save this somewhere (Notepad) — you'll need it in Step 3
3. Now go back to the repo root: https://github.com/Mikezinboxx/gcia-portal
4. Click **Add file** → **Upload files**
5. Drag ALL the files from this download into the upload area
6. In the commit message, type: `Add GCIA Admin Dashboard`
7. Click **Commit changes**

### Step 3: Fix the PortalApp.jsx File
1. In GitHub, navigate to `src/PortalApp.jsx`
2. Click the **pencil icon** (Edit this file)
3. Select everything in the file (Ctrl+A)
4. Paste your original App.jsx content that you saved in Step 2
5. IMPORTANT: Find the line that says `export default function App()` 
   and change `App` to `PortalApp`:
   ```
   export default function PortalApp()
   ```
6. Click **Commit changes**

### Step 4: Set Environment Variables in Vercel
1. Go to https://vercel.com/dennis-josephs-projects/gcia-portal
2. Click **Settings** tab
3. Click **Environment Variables** in the left sidebar
4. Add these two variables:

   **Variable 1:**
   - Name: `VITE_SUPABASE_URL`
   - Value: `https://kuxghlzfttegkfuvcyhh.supabase.co`
   - Click **Save**

   **Variable 2:**
   - Name: `VITE_SUPABASE_ANON_KEY`  
   - Value: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt1eGdobHpmdHRlZ2tmdXZjeWhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2MjQ4MzEsImV4cCI6MjA4ODIwMDgzMX0.a4FmnqTB_3GmJHhQ-4IKjY5cc0GtvHmIANvxw4KCz_g`
   - Click **Save**

### Step 5: Redeploy
1. Go to **Deployments** tab in Vercel
2. Click the **three dots (...)** next to the latest deployment
3. Click **Redeploy**
4. Wait for the deployment to finish (should take ~30 seconds)

### Step 6: Test the Admin Dashboard
1. Go to: https://gcia-portal.vercel.app/admin
2. You should see the login page
3. Enter the email and password you created in Step 1
4. You should see the Admin Overview dashboard with:
   - 348 total rules
   - 8 verticals
   - Rules by vertical breakdown
   - Recent changes

### Troubleshooting
- **Login fails**: Make sure you created the user in the GCIA Supabase project (not PVP)
- **Blank page**: Check that environment variables are set in Vercel and you redeployed
- **Portal pages broken**: Make sure PortalApp.jsx has your original App.jsx content with the function name changed to PortalApp
