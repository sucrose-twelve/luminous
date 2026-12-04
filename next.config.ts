import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  agentRules: false,

  cacheComponents: true,
  cacheHandlers: {
    remote: require.resolve("./src/libs/cache-handlers/redis-handler.js")
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "4mb"
    },
    /**
     * `bun run build` deletes `.next` first, so a Turbopack build cache would never be read back.
     */
    turbopackFileSystemCacheForBuild: false
  },

  httpAgentOptions: {
    keepAlive: false
  },

  images: {
    qualities: [25, 50, 75, 100],
    localPatterns: [
      { pathname: "/api/art/**", search: "" },
      { pathname: "/static/images/**", search: "" }
    ]
  },

  logging: {
    fetches: {
      fullUrl: true,
      hmrRefreshes: true
    },
    incomingRequests: true
  },

  partialPrefetching: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,

  /**
   * There is no home page: the catalogue is the front door. Temporary, so browsers don't cache the hop.
   */
  async redirects() {
    return [{ source: "/", destination: "/browse", permanent: false }]
  }
}

export default nextConfig
