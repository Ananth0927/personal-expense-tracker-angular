# SpendWise — Personal Expense Tracker Angular UI

A responsive Angular 20 standalone frontend for the Spring Boot Personal Expense Tracker backend.

## Features

- Registration and login screens
- JWT authentication with an HTTP interceptor
- Protected routes and logout
- Dashboard with income, expenses, remaining balance and category spending chart
- Transaction list, search, type filters, create, edit and delete
- Income and expense categories
- Monthly budgets
- Responsive desktop and mobile layout
- INR currency formatting

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Angular CLI 20 (optional; npm scripts use the local CLI)
- The Spring Boot backend running on `http://localhost:8080`

## Run the frontend

1. Extract the ZIP.
2. Open the folder in VS Code or IntelliJ.
3. Open a terminal in the project folder.
4. Install packages:

   ```bash
   npm install
   ```

5. Start Angular:

   ```bash
   npm start
   ```

6. Open `http://localhost:4200`.

## Backend connection

The API base URL is configured in:

`src/environments/environment.ts`

Default:

```ts
apiUrl: 'http://localhost:8080/api'
```

Change this value if your Spring Boot backend uses a different host or port.

The frontend expects these backend endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/dashboard/summary?month=YYYY-MM` | Dashboard |
| GET/POST | `/api/transactions` | List/create transactions |
| PUT/DELETE | `/api/transactions/{id}` | Update/delete transaction |
| GET/POST | `/api/categories` | List/create categories |
| GET/POST | `/api/budgets?month=YYYY-MM` / `/api/budgets` | List/create budgets |
| DELETE | `/api/budgets/{id}` | Delete budget |
| POST | `/api/notifications/monthly-summary` | Email the current monthly summary to the authenticated user |

The overview calls this endpoint only when the user turns on **Enable email**. Its request body
contains only `userId`, `emailId`, `totalSalary` (total income), `totalExpense`, and `totalBudget`
(sum of configured limits). Loading Overview and turning the switch off make no email API request.

## Run backend and frontend together

1. Start MySQL.
2. Start the Spring Boot backend on port `8080`.
3. Start this Angular project on port `4200`.
4. Register a user, then sign in.
5. Add categories and transactions, then view the dashboard.

The backend must allow CORS from `http://localhost:4200`. The backend project generated alongside this UI already includes a CORS configuration for that origin.

## Important implementation notes

- The JWT is stored in browser `localStorage` and sent as `Authorization: Bearer <token>`.
- For a production deployment, use HTTPS and consider a secure, HttpOnly cookie-based token strategy.
- The budget screen currently shows the configured budget limit. The current backend response does not provide actual spending-versus-budget progress, so the UI does not calculate or invent that figure.
- Dashboard charts use Chart.js.
- The project is source-complete but has not been installed or compiled in this environment. Run `npm install` and `npm run build`; share any build error if you want help fixing it.

## Project structure

```text
src/
  app/
    core/
      auth.guard.ts
      auth.interceptor.ts
      auth.service.ts
      expense-api.service.ts
      models.ts
    pages/
      login.component.ts
      register.component.ts
      dashboard.component.ts
      transactions.component.ts
      categories.component.ts
      budgets.component.ts
    shared/
      shell.component.ts
      page-shell.ts
    app.component.ts
    app.routes.ts
  environments/
    environment.ts
  main.ts
  styles.css
```
