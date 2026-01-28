# 🚀 Monorepo Reference

A template repository to help you set up a modern monorepo with **React** (frontend) and **NestJS** (backend) using Yarn Workspaces.

## 📁 Project Structure

The `apps/` folder contains all your applications. This approach allows for easy scalability—add mobile apps, admin panels, or other services in the future without cluttering the root directory.

```
monorepo-reference/
├── apps/
│   ├── client/          # React + Vite frontend
│   └── server/          # NestJS backend
├── package.json         # Root workspace configuration
└── README.md
```

---

## 🛠️ Setup Guide

### 1️⃣ Root Configuration

Initialize the root workspace with:

```bash
yarn init -y
```

Then update [package.json](package.json) to include:

```json
{
  "private": true,
  "workspaces": ["apps/*"]
}
```

**Why `private: true`?** Yarn Workspaces only work in private projects.

---

### 2️⃣ Frontend Setup (React + Vite)

Create the frontend application:

```bash
yarn create vite apps/client --template react-ts
cd apps/client
yarn
```

Update [apps/client/package.json](apps/client/package.json):

```json
{
  "name": "@apps/client",
  "private": true
}
```

#### Add Tailwind CSS

```bash
yarn add tailwindcss @tailwindcss/vite
```

**Configure in [apps/client/vite.config.ts](apps/client/vite.config.ts):**

```typescript
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

**Import Tailwind in [apps/client/src/index.css](apps/client/src/index.css):**

```css
@import 'tailwindcss';
```

#### Optional: Add Icons

```bash
yarn add lucide-react
```

---

### 3️⃣ Backend Setup (NestJS)

Create the backend application:

```bash
mkdir apps/server
cd apps/server
yarn add -D @nestjs/cli
nest new .
```

**⚠️ Important:** NestJS creates a `.git` folder. Remove it to avoid a nested git repository:

```bash
rm -r .git  # macOS/Linux
rmdir /s .git  # Windows PowerShell
```

Update [apps/server/package.json](apps/server/package.json):

```json
{
  "name": "@apps/server",
  "private": true
}
```

---

### 4️⃣ Configure Root Workspace Scripts

Update [package.json](package.json) scripts:

```json
{
  "scripts": {
    "dev": "concurrently \"yarn workspace @apps/server start\" \"yarn workspace @apps/client dev\"",
    "dev:client": "yarn workspace @apps/client dev",
    "dev:server": "yarn workspace @apps/server start",
    "build": "concurrently \"yarn workspace @apps/server build\" \"yarn workspace @apps/client build\"",
    "format": "prettier --write ."
  }
}
```

Install concurrently:

```bash
yarn add concurrently
```

---

## 🚀 Running the Project

### Start Both Frontend & Backend

```bash
yarn dev
```

### Start Only Frontend

```bash
yarn dev:client
```

### Start Only Backend

```bash
yarn dev:server
```

### Install All Dependencies

```bash
yarn install
```

This automatically installs dependencies for root, client, and server.

---

## 🎨 Development

- **Frontend:** [apps/client/src](apps/client/src)
- **Backend:** [apps/server/src](apps/server/src)
- **Format Code:** `yarn format`

---

## 📚 Resources

- [Yarn Workspaces Documentation](https://yarnpkg.com/features/workspaces)
- [React + Vite](https://vitejs.dev/guide/#scaffolding-your-first-vite-project)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Tailwind CSS](https://tailwindcss.com/)
