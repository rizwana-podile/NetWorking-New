# NetPulse Toolkit

Zero-dependency Node.js network diagnostics, CIDR subnetting, and operational utilities.

## Features

- **CIDR Parsing & Membership:** IPv4-to-integer conversion, subnet boundary calculations, and `ipInCidr` checks (`src/cidr.js`).
- **HTTP Service:** Lightweight `/health` and `/api/cidr` REST endpoints (`src/server.js`).
- **Automated Tests:** Native `node:test` unit test suite with zero external packages.

## Quick Start

```bash
# Start the HTTP server (default port 4100)
PORT=4100 npm start

# Run syntax checks
npm run check

# Run unit tests
npm test
```

## HTTP API Reference

### `GET /health`
Returns service liveness and process uptime.

### `GET /api/cidr?cidr=192.168.1.0/24&ip=192.168.1.42`
Returns calculated subnet boundaries, netmask, broadcast address, usable host counts, and optional `containsIp` boolean.

## Project Structure

```
NetWorking-New/
├── src/
│   ├── cidr.js      # Core IPv4 & CIDR math
│   └── server.js    # Zero-dependency HTTP server
├── tests/
│   └── cidr.test.js # Native node:test suite
└── package.json
```

## Contributing

1. Create a dedicated feature or fix branch off `main`.
2. Run `npm run check && npm test`.
3. Open a pull request with problem summary, solution, and test output.

## License

MIT
