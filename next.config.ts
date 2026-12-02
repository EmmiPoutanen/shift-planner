/** Keep libSQL packages external so their native Node bindings load at runtime. */
import type { NextConfig } from "next";
const config: NextConfig = {
  serverExternalPackages: ["@libsql/client", "libsql"],
};
export default config;
