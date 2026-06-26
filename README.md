## Getting Started

First, run the following commands to setup the project on port 3000:


If you don't have nvm please install it by:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
```

The, if you don't have node 25:
```bash
nvm install 25
```

Then, to run the project:
```bash
nvm use 25
# then
npm install
# then
npx prisma generate 
# then
npx prisma migrate dev --name init
# then
npx tsx prisma/seed.ts
# then
npm run dev
```
