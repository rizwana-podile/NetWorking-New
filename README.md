# NetPulse — Network Diagnostics & Observability Toolkit

A zero-dependency Node.js network engineering toolkit and HTTP service for IPv4 CIDR subnetting and address membership checks.

## Quick Start

```bash
npm run check
npm test
npm start
```

The HTTP server listens on `process.env.PORT` (default `4100`).

## Scripts

| Script | Command | Description |
| --- | --- | --- |
| `start` | `node src/server.js` | Starts the NetPulse HTTP server |
| `test` | `node --test tests/*.test.js` | Runs the built-in Node test suite |
| `check` | `node --check src/cidr.js && node --check src/server.js` | Validates JavaScript syntax |

## HTTP API

### `GET /health`

Returns service health and process uptime.

**Response (`200 OK`):**

```json
{
  "status": "ok",
  "service": "netpulse-toolkit",
  "uptime": 12.345
}
```

### `GET /api/cidr`

Parses an IPv4 CIDR block and optionally checks whether a target IPv4 address belongs to the subnet.

**Query Parameters:**

- `cidr` (required): IPv4 CIDR notation in `<ip>/<prefix>` format (e.g. `10.20.30.45/24`).
- `ip` (optional): IPv4 address to test for membership within the CIDR block.

**Example Request:**

```bash
curl "http://localhost:4100/api/cidr?cidr=10.20.30.45/24&ip=10.20.30.200"
```

**Response (`200 OK`):**

```json
{
  "success": true,
  "data": {
    "cidr": "10.20.30.0/24",
    "prefix": 24,
    "netmask": "255.255.255.0",
    "networkAddress": "10.20.30.0",
    "broadcastAddress": "10.20.30.255",
    "firstUsable": "10.20.30.1",
    "lastUsable": "10.20.30.254",
    "totalHosts": 256,
    "usableHosts": 254,
    "containsIp": true
  }
}
```

**Error Responses:**

- `400 Bad Request`: Invalid `cidr` or `ip` input (`{ "success": false, "message": "..." }`).
- `404 Not Found`: Unknown route (`{ "success": false, "message": "Not Found" }`).

## CIDR Module (`src/cidr.js`)

- `ipv4ToInt(ip)` — Converts a dotted-quad IPv4 string to an unsigned 32-bit integer.
- `intToIpv4(num)` — Converts a 32-bit integer back to dotted-quad IPv4 format.
- `parseCidr(cidr)` — Returns `{ cidr, prefix, netmask, networkAddress, broadcastAddress, firstUsable, lastUsable, totalHosts, usableHosts }`.
- `ipInCidr(ip, cidr)` — Returns `true` if `ip` lies within `cidr`, otherwise `false`.
