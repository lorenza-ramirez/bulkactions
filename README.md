# bulkactions

Clickable prototype of the redesigned bulk actions on the Claims page in Athelas Air.
It is for design reviews and demos. All payers, patients, claims and amounts are illustrative.

## What is in it

- Claims page with group selection and the bulk actions bar
- More Actions modal with one-click actions, Submit with error override, Adjust, Push to PR, Push to Next Payer, Tag, Assign, Comment and Attach Documents
- Appeals: Send Package, Request Submission and Underpayments
- Create Appeal Package: Materials, then Review and send
- Resolve submission errors

## Run it on your computer

You need Node.js 18 or newer.

```
npm install
npm run dev
```

Then open the address it shows, usually http://localhost:5173.

## Put it on GitHub

1. Create a new repository on GitHub called `bulkactions`. Leave it empty, without a README.
2. In this folder, run:

```
git init
git add .
git commit -m "Bulk actions prototype"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/bulkactions.git
git push -u origin main
```

## Put it on Vercel

1. Go to vercel.com, then Add New, then Project.
2. Import the `bulkactions` repository from GitHub.
3. Vercel detects Vite. Keep the defaults: build command `npm run build`, output folder `dist`.
4. Click Deploy. Each push to `main` deploys again.

## Good to know

- Athelas AI features call the AI service directly from the browser. That only works inside Claude. On Vercel those calls fail, and the prototype shows its built-in fallback text instead.
- The page asks search engines not to index it. If the prototype should stay private, turn on Vercel password or team protection in the project settings.
- Data is fixed, so every demo looks the same. Today's date is set to Nov 18, 2026.
