# Connect real phones with Firebase

> **Status:** set up for project `restaurant-orders-5f305f`, live at https://bloomandbrew.web.app. The earlier addresses, https://roshcaffe.web.app and https://restaurant-orders-5f305f.web.app, show the same app and must stay online while QR codes printed with them are in use. Each deploy updates all three. For later updates, run only the build and deploy commands in step 4.

Until `.env.local` is filled in, the app keeps saving data in this browser only.

## 1. Create the project

1. Open https://console.firebase.google.com and create a project. Google Analytics is not needed.
2. Open **Firestore Database** and choose **Create database**. Pick the default database, a location near you (for India, `asia-south1`), and **production mode**.
3. Open **Authentication** and choose **Get started**. Turn on **Email/Password**.
4. Under **Authentication > Users**, choose **Add user**. Enter the owner's email and a strong password. **Do this before step 3 below**, so nobody else can register that email.

## 2. Add your keys

1. Open **Project settings > Your apps**, choose the web icon `</>`, and register an app.
2. Copy `.env.example` to a new file named `.env.local`.
3. Fill in the four Firebase values shown on screen.
4. Set `VITE_PUBLIC_URL` to `https://YOUR-PROJECT-ID.web.app`.

These web keys are not secret. The database is protected by `firestore.rules`.

## 3. Set the owner

In `firestore.rules`, put the owner's **User UID** in the `isOwner` function. Copy it from the owner's row in **Authentication > Users**. Only that account can manage the restaurant.

If you ever delete and re-create the owner account, it gets a new UID: update the rules and publish them again.

## 4. Publish

Run these in the project folder, one at a time. The first opens a Google sign-in page.

```powershell
npx firebase-tools@latest login
```

```powershell
npm run build
```

```powershell
npx firebase-tools@latest deploy --only firestore,hosting --project YOUR-PROJECT-ID
```

Database indexes can take a few minutes to build. Until then the owner page says the database is still being set up.

## 5. Start using it

1. Open `https://YOUR-PROJECT-ID.web.app/owner` and sign in. Your menu and tables are created the first time.
2. Check the menu and prices.
3. Open **Tables** and print the codes. Codes printed before this step do not work.
4. Scan one with your phone on mobile data and place a test order.

After any later change to the code, run the build and deploy commands again.

## Limits to know

- One order can have up to 15 different dishes, in any quantity. The guest can place another order.
- Anyone who has a table's code can order from anywhere. If a code is misused, remove the table and add it again to get a new code.
- Firebase's free plan has daily limits. Check the **Usage** tab in the console as you get busier.
