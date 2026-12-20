import dns from "node:dns/promises";
import net from "node:net";

const MAX_REDIRECTS = 5;

/**
 * Addresses a server-side fetch must never reach: loopback, private networks,
 * link-local (including cloud metadata at 169.254.169.254), carrier-grade NAT,
 * documentation, benchmarking, multicast and reserved ranges.
 * @see {@link https://www.iana.org/assignments/iana-ipv4-special-registry/}
 * @see {@link https://www.iana.org/assignments/iana-ipv6-special-registry/}
 */
const blockList = new net.BlockList();

/**
 * @type {Array<[string, number]>}
 */
const ipv4Ranges = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

for (const [network, prefix] of ipv4Ranges) {
  blockList.addSubnet(network, prefix, "ipv4");
}

/**
 * @type {Array<[string, number]>}
 */
const ipv6Ranges = [
  ["::", 128], // Unspecified
  ["::1", 128], // Loopback
  ["64:ff9b::", 96], // NAT64, likewise
  ["64:ff9b:1::", 48], // Local-use NAT64
  ["100::", 64], // Discard
  ["2001:db8::", 32], // Documentation
  ["fc00::", 7], // Unique local
  ["fe80::", 10], // Link-local
  ["fec0::", 10], // Site-local (deprecated)
  ["ff00::", 8], // Multicast
];

for (const [network, prefix] of ipv6Ranges) {
  blockList.addSubnet(network, prefix, "ipv6");
}

/**
 * IPv4-mapped IPv6 addresses, which could wrap any internal IPv4 address.
 * Kept apart from `blockList`, which would otherwise match every IPv4 address
 * against this range.
 */
const ipv4MappedList = new net.BlockList();
ipv4MappedList.addSubnet("::ffff:0:0", 96, "ipv6");

/**
 * Check whether an IP address is public
 * @param {string} address - IP address
 * @returns {boolean} Address is public
 */
export const isPublicAddress = (address) => {
  const family = net.isIP(address);
  if (family === 0) {
    return false;
  }

  if (family === 6 && ipv4MappedList.check(address, "ipv6")) {
    return false;
  }

  return !blockList.check(address, family === 4 ? "ipv4" : "ipv6");
};

/**
 * Check whether a URL may be fetched when discovering client information
 *
 * A client identifier’s host name must be a domain name: IP addresses are not
 * permitted except loopback, and the authorization endpoint is told not to
 * fetch those. So no IP literal is worth fetching, which is why this refuses
 * them outright rather than sorting internal ranges from public ones.
 *
 * This only looks at the URL. A domain name can still resolve to an internal
 * address, so fetch with `safeFetch()`, which also checks where it resolves.
 * @param {URL} url - URL to check
 * @returns {boolean} URL is safe to fetch
 * @see {@link https://indieauth.spec.indieweb.org/#client-identifier}
 * @see {@link https://indieauth.spec.indieweb.org/#client-information-discovery}
 */
export const isFetchableOrigin = (url) => {
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return false;
  }

  const hostname = url.hostname.replaceAll(/^\[|]$/g, "").toLowerCase();

  // Any IP literal, loopback or not: none are valid client identifiers.
  // The URL parser normalises decimal, hexadecimal and octal encodings of an
  // IPv4 address (`2130706433`, `0x7f000001`, `0177.0.0.1`) to dotted decimal,
  // so `net.isIP` recognises those too.
  return (
    hostname !== "localhost" &&
    !hostname.endsWith(".localhost") &&
    net.isIP(hostname) === 0
  );
};

/**
 * Throw unless a URL is fetchable and its host name resolves only to public
 * addresses. Every address is checked, as the connection may use any of them.
 * @param {URL} url - URL to check
 */
const assertPublicUrl = async (url) => {
  if (!isFetchableOrigin(url)) {
    throw new Error(`Refusing to fetch ${url.href}`);
  }

  const addresses = await dns.lookup(url.hostname, {
    all: true,
    verbatim: true,
  });

  if (
    addresses.length === 0 ||
    addresses.some(({ address }) => !isPublicAddress(address))
  ) {
    throw new Error(`Refusing to fetch ${url.href}: not a public address`);
  }
};

/**
 * Fetch a URL supplied by someone else, such as a `client_id`, without letting
 * it reach internal services (server-side request forgery)
 *
 * Checks the URL and every address its host name resolves to, then follows
 * redirects by hand so that each new location is checked the same way. Throws
 * if any check fails, so callers can fail closed in their existing `catch`.
 *
 * A small window remains between the lookup here and the one `fetch()` makes
 * when connecting (DNS rebinding). Closing it means connecting to the checked
 * address, which needs an Undici dispatcher with its own `connect.lookup`.
 * @param {string} url - URL to fetch
 * @param {RequestInit} [options] - Fetch options (`redirect` is ignored)
 * @returns {Promise<Response>} Response from the final location
 */
export const safeFetch = async (url, options = {}) => {
  let currentUrl = new URL(url);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicUrl(currentUrl);

    const response = await fetch(currentUrl, {
      ...options,
      redirect: "manual",
    });

    const location = response.headers.get("location");
    if (!location || response.status < 300 || response.status > 399) {
      return response;
    }

    // Discard the redirect body before following it
    await response.body?.cancel();
    currentUrl = new URL(location, currentUrl);
  }

  throw new Error(`Too many redirects fetching ${url}`);
};
