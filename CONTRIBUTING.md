# Contributing to SolScout

First off, thank you for considering contributing to SolScout! 🎉

## Code of Conduct

This project and everyone participating in it is governed by respect, professionalism, and collaboration.

## How Can I Contribute?

### 🐛 Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce**
- **Expected vs actual behavior**
- **Environment details** (OS, Node version, etc.)
- **Logs** (sanitize private keys!)

### 💡 Suggesting Features

Feature suggestions are welcome! Please:

- Use a clear and descriptive title
- Provide detailed explanation of the feature
- Explain why this would be useful
- Include examples if possible

### 🔧 Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Follow the coding style** (see below)
3. **Write tests** for new features
4. **Update documentation** if needed
5. **Test thoroughly** in paper trading mode
6. **Commit with descriptive messages** (see commit conventions)

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/sol-scout.git
cd sol-scout

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Start development servers
pnpm dev:backend  # Terminal 1
pnpm dev:frontend # Terminal 2
```

## Coding Style

### TypeScript

- Use TypeScript strict mode
- Prefer `interface` over `type` for object shapes
- Use `const` for immutable values
- Prefer arrow functions for anonymous functions
- Use meaningful variable names

```typescript
// Good
interface TokenData {
  address: string;
  marketCap: number;
  liquidity: number;
}

const filterTokens = (tokens: TokenData[], minLiquidity: number): TokenData[] => {
  return tokens.filter(token => token.liquidity >= minLiquidity);
};

// Avoid
type TokenData = {
  a: string;
  mc: number;
  liq: number;
}

function filterTokens(t: any, m: any) {
  return t.filter((x: any) => x.liq >= m);
}
```

### Code Organization

- Keep files under 300 lines
- One component/class per file
- Group related functionality in directories
- Use barrel exports (`index.ts`)

### Comments

- Write self-documenting code
- Comment **why**, not **what**
- Use JSDoc for public APIs

```typescript
// Good
/**
 * Calculates realistic slippage based on liquidity depth
 * @param amount - Trade amount in SOL
 * @param liquidity - Pool liquidity in USD
 * @returns Estimated slippage percentage
 */
export const calculateSlippage = (amount: number, liquidity: number): number => {
  const impactFactor = (amount * solPrice) / liquidity;
  return Math.min(impactFactor * 100, 50); // Cap at 50%
};

// Avoid
// This function calculates slippage
export const calculateSlippage = (amount: number, liquidity: number): number => {
  const impactFactor = (amount * solPrice) / liquidity;
  return Math.min(impactFactor * 100, 50);
};
```

## Commit Conventions

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
feat(scanner): add Photon API integration

Implements real-time token discovery via Photon API with
fallback to DEX Screener for redundancy.

Closes #42

---

fix(paper-trading): correct slippage calculation

Previous calculation didn't account for price impact
on low liquidity pools. Now uses logarithmic model.

---

docs(readme): update filter configuration examples
```

## Testing

### Unit Tests

```bash
pnpm test                # Run all tests
pnpm test:watch         # Watch mode
pnpm test:coverage      # Coverage report
```

Write tests for:
- Filter logic
- Paper trading calculations
- Price calculations
- Safety checks

### Integration Tests

```bash
pnpm test:integration
```

Test:
- API endpoints
- Database operations
- WebSocket connections

### Manual Testing Checklist

Before submitting PR:

- [ ] Test in paper trading mode
- [ ] Verify all filters work correctly
- [ ] Check dashboard displays data properly
- [ ] Test wallet connection (if applicable)
- [ ] Verify no console errors
- [ ] Test on different browsers (if frontend)
- [ ] Check responsive design (if frontend)

## Project Structure Guidelines

### Backend

```
backend/src/
├── scanners/        # External API integrations
├── filters/         # Token filtering logic
├── trader/          # Trading execution
│   ├── live.ts      # Real trading (Jupiter)
│   └── paper.ts     # Paper trading simulator
├── analysis/        # PnL and metrics
├── database/        # Data persistence
├── websocket/       # Real-time communication
├── types/           # TypeScript definitions
├── utils/           # Helper functions
└── index.ts         # Entry point
```

### Frontend

```
frontend/
├── components/
│   ├── Scanner/     # Token discovery UI
│   ├── Trading/     # Trade execution UI
│   ├── Analytics/   # Charts and metrics
│   ├── Wallet/      # Wallet integration
│   └── common/      # Shared components
├── hooks/           # Custom React hooks
├── services/        # API clients
├── store/           # State management
├── utils/           # Helper functions
└── pages/           # Next.js pages
```

## Documentation

When adding features, update:

- `README.md` - Main documentation
- `docs/FILTERS.md` - Filter documentation
- `docs/PAPER_TRADING.md` - Paper trading guide
- `docs/API.md` - API documentation
- Inline code comments
- JSDoc annotations

## Security Considerations

**Critical**: Never commit:
- Private keys
- API keys
- Wallet files
- Real user data

**Always**:
- Use `.env` for secrets
- Validate all external data
- Sanitize logs (remove keys)
- Use parameterized queries
- Implement rate limiting

## Performance Guidelines

- Minimize API calls (use caching)
- Debounce user inputs
- Use pagination for large lists
- Optimize database queries
- Use WebSocket for real-time updates (not polling)

## Questions?

- **General questions**: [GitHub Discussions](https://github.com/yourusername/sol-scout/discussions)
- **Bug reports**: [GitHub Issues](https://github.com/yourusername/sol-scout/issues)
- **Security issues**: Email security@solscout.com (DO NOT create public issue)

## Recognition

Contributors will be:
- Listed in `CONTRIBUTORS.md`
- Mentioned in release notes
- Given credit in documentation

---

Thank you for making SolScout better! 🚀
