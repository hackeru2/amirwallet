# PayPlus Wallet Transaction System

A Node.js + TypeScript backend service for a fintech-style wallet and transaction processing system. Handles secure money management with concurrency control, idempotency, structured error handling, and comprehensive audit logging.

## Features

- 🏦 **Wallet Management**: Create and manage employee/company wallets with balance tracking
- 💳 **Merchant Management**: CRUD operations for merchants
- 💰 **Transaction Processing**: Charge and refund transactions with idempotency support
- 📊 **Ledger Entries**: Immutable audit trail for all financial transactions
- 🔒 **Concurrency Control**: Row-level locking and optimistic locking to prevent race conditions
- ✅ **Structured Error Handling**: Consistent error responses with codes and details
- 🐳 **Docker Support**: Complete Docker and Docker Compose setup
- 💾 **Safe Money Handling**: Minor units (cents) to avoid floating-point precision issues
- ✔️ **Idempotency**: Request deduplication using idempotency keys

## Tech Stack

- **Runtime**: Node.js 20
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MySQL 8.0
- **ORM**: Prisma
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Docker and Docker Compose
- Node.js 20+ (for local development)
- npm or yarn

## Quick Start with Docker

### 1. Clone the repository

```bash
git clone <repository-url>
cd amirwallet
```

### 2. Create environment file

```bash
cp .env.example .env
```

### 3. Start services with Docker Compose

```bash
docker-compose up --build
```

This will:

- Build the Node.js application image
- Start MySQL 8.0 container
- Run database migrations
- Start the Express server on port 3000

### 4. Verify the service is running

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Start MySQL only

```bash
docker-compose up mysql
```

### 3. Set up environment

```bash
cp .env.example .env
```

Update `.env` with your database credentials.

### 4. Run Prisma migrations

```bash
npm run prisma:migrate
```

### 5. Seed database

```bash
npm run db:seed
```

### 6. Start development server

```bash
npm run dev
```

Server will run on `http://localhost:3000`

## API Endpoints

### Merchants

- `POST /api/merchants` - Create merchant
- `GET /api/merchants` - List merchants (with pagination)
- `GET /api/merchants/:id` - Get merchant details
- `PUT /api/merchants/:id/status` - Activate/inactivate merchant

### Wallets

- `POST /api/wallets` - Create wallet
- `GET /api/wallets` - List wallets (with pagination)
- `GET /api/wallets/:id` - Get wallet details with balance
- `PUT /api/wallets/:id/status` - Activate/inactivate wallet
- `GET /api/wallets/:id/ledger-entries` - Get wallet ledger entries

### Transactions

- `POST /api/transactions/charge` - Create charge transaction
- `POST /api/transactions/refund` - Create refund transaction
- `GET /api/transactions` - List transactions (with optional filters)
- `GET /api/transactions/:id` - Get transaction details
- `GET /api/transactions/:id/ledger-entries` - Get transaction ledger entries

### Health

- `GET /health` - Health check endpoint

## Example API Calls

### Create a Merchant

```bash
curl -X POST http://localhost:3000/api/merchants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "TechCorp Store"
  }'
```

### Create a Wallet

```bash
curl -X POST http://localhost:3000/api/wallets \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "emp_001",
    "currency": "ILS",
    "initialBalance": "100.50"
  }'
```

### Process a Charge

```bash
curl -X POST http://localhost:3000/api/transactions/charge \
  -H "Content-Type: application/json" \
  -d '{
    "walletId": "wallet_id_here",
    "merchantId": "merchant_id_here",
    "amount": "50.00",
    "currency": "ILS",
    "idempotencyKey": "unique-key-12345"
  }'
```

### Process a Refund

```bash
curl -X POST http://localhost:3000/api/transactions/refund \
  -H "Content-Type: application/json" \
  -d '{
    "originalTransactionId": "transaction_id_here",
    "idempotencyKey": "refund-key-12345"
  }'
```

## Error Handling

All errors follow a consistent format:

```json
{
  "error": {
    "code": "insufficient_funds",
    "message": "Wallet does not have enough available balance",
    "status": 409,
    "details": {
      "wallet_id": "wallet_123",
      "available_balance": "50.00",
      "requested_amount": "100.00"
    }
  }
}
```

## Database Schema

### Wallets

- `id` - Unique identifier
- `employeeId` - Employee/company identity
- `currency` - Currency code (e.g., ILS)
- `balanceMinorUnits` - Balance in minor units (cents)
- `status` - active/inactive
- `version` - For optimistic locking
- `createdAt`, `updatedAt` - Timestamps

### Merchants

- `id` - Unique identifier
- `name` - Merchant name
- `status` - active/inactive
- `createdAt`, `updatedAt` - Timestamps

### Transactions

- `id` - Unique identifier
- `walletId` - Reference to wallet
- `merchantId` - Reference to merchant
- `type` - charge/refund
- `amountMinorUnits` - Amount in cents
- `currency` - Transaction currency
- `status` - pending/completed/failed/declined
- `declineReason` - Reason if declined
- `idempotencyKey` - For request deduplication
- `originalTransactionId` - For refunds
- `createdAt`, `updatedAt` - Timestamps

### Ledger Entries

- `id` - Unique identifier
- `walletId` - Reference to wallet
- `transactionId` - Reference to transaction
- `type` - charge/refund (audit)
- `amountMinorUnits` - Amount in cents (negative for debit)
- `currency` - Entry currency
- `createdAt` - Creation timestamp (immutable)

## Key Design Decisions

### 1. Minor Units for Money Handling

All monetary amounts are stored in minor units (cents) to avoid floating-point precision issues. This is a standard practice in fintech applications.

### 2. Concurrency Control

The system uses **row-level locking** within database transactions to prevent race conditions when multiple charge requests hit the same wallet simultaneously. Only one request will succeed.

### 3. Idempotency

Idempotency keys are stored uniquely in the database. If the same request is received twice with the same key, the first response is returned, preventing duplicate processing.

### 4. Ledger Entries

Ledger entries are immutable audit records created only for successful transactions. Failed/declined transactions don't create ledger movement, maintaining financial accuracy.

### 5. Optimistic Locking

Wallets have a `version` column for optimistic locking, useful for concurrent reads with eventual writes.

### 6. Status Validation

Inactive wallets and merchants cannot perform successful transactions, enforced at the service layer and database constraints.

## Troubleshooting

### Database connection issues

```bash
# Check if MySQL container is running
docker-compose ps

# View MySQL logs
docker-compose logs mysql

# Restart services
docker-compose down
docker-compose up --build
```

### Migration issues

```bash
# Reset database (WARNING: destructive)
npm run prisma:migrate:reset

# Or manually in Docker
docker-compose exec mysql mysql -u payplus -ppayplus123 -D payplus_wallet
```

### Port conflicts

If ports 3000 or 3306 are already in use, update `.env`:

```env
APP_PORT=3001
DB_PORT=3307
```

## Available Scripts

```bash
npm run dev              # Start development server with ts-node
npm run build            # Compile TypeScript
npm run start            # Run compiled application
npm run typecheck        # Type check without compilation
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Create and apply migrations
npm run db:push          # Push schema to database
npm run db:seed          # Seed database with sample data
```

## Docker Commands

```bash
# Build and start all services
docker-compose up --build

# Start services in background
docker-compose up -d

# View logs
docker-compose logs -f app
docker-compose logs -f mysql

# Stop services
docker-compose down

# Remove volumes (WARNING: deletes data)
docker-compose down -v

# Rebuild images
docker-compose build --no-cache
```

## Performance Considerations

1. **Indexes**: Key columns (`status`, `idempotencyKey`, `walletId`, etc.) are indexed for fast lookups
2. **Transactions**: Database transactions ensure consistency for concurrent operations
3. **Pagination**: List endpoints support optional pagination to handle large datasets
4. **Connection Pooling**: Prisma manages database connection pooling automatically

## Security Considerations

1. All transactions are validated at the application level
2. Database constraints enforce business rules (positive amounts, valid statuses)
3. Ledger entries are immutable for audit compliance
4. Non-root user in Docker container
5. Health check endpoints exposed only for monitoring

## Future Enhancements

- [ ] Authorization and authentication
- [ ] Rate limiting
- [ ] Comprehensive unit and integration tests
- [ ] Structured logging (Winston/Pino)
- [ ] GraphQL API layer
- [ ] Webhook notifications for transaction events
- [ ] Transaction reversal (separate from refunds)
- [ ] Batch transaction processing
- [ ] Analytics and reporting endpoints

## License

ISC

## Support

For issues or questions, please create an issue in the repository.
