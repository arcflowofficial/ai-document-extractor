# Deploying ArcFlow to Vercel

This project is a React Native-like (Web) application built with Vite. It is ready for "Zero Configuration" deployment on Vercel, but requires one environment variable to function.

## Prerequisites

1.  A [GitHub](https://github.com/) account.
2.  A [Vercel](https://vercel.com/) account.

## Steps

### 1. Push to GitHub
If you haven't already, push your code to a GitHub repository.

```bash
git init
git add .
git commit -m "Ready for deploy"
# git remote add origin <your-repo-url>
# git push -u origin main
```

### 2. Import into Vercel
1.  Log in to your Vercel Dashboard.
2.  Click **"Add New..."** -> **"Project"**.
3.  Find your `arcflow-ai-document-extractor` repository and click **"Import"**.

### 3. Configure Project
Vercel should automatically detect `Vite`. The default build command (`vite build`) and output directory (`dist`) are correct.

**IMPORTANT: Environment Variables**
You must add your API key for the app to work.
1.  Expand the **"Environment Variables"** section.
2.  Add the following variable:
    *   **Name**: `GEMINI_API_KEY`
    *   **Value**: `your_actual_google_gemini_api_key`
3.  Click **Add**.

### 4. Deploy
Click **"Deploy"**. Vercel will build your project. Once finished, you will get a live URL (e.g., `https://arcflow-extractor.vercel.app`).
