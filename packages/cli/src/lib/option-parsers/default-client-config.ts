import { ETH_ENS_IPFS_MODULE_CONSTANTS } from "../defaults/infra-modules/eth-ens-ipfs";

import {
  ClientConfigBuilder,
  PolywrapClientConfigBuilder,
} from "@polywrap/client-config-builder-js";
import { ExtendableUriResolver } from "@polywrap/uri-resolver-extensions-js";
import { WasmPackage } from "@polywrap/wasm-js";
import * as Sys from "@polywrap/sys-config-bundle-js";
import fs from "fs";
import path from "path";

// These resolvers are downloaded from wrapscan.io before first use, and every
// resolution tries them, so they're never registered by default
const WRAPSCAN_HOSTED_RESOLVERS = [
  "https://wraps.wrapscan.io/r/polywrap/wrapscan-uri-resolver@1.0",
  "ipfs/QmdYoDrXPxgjSoWuSWirWYxU5BLtpGVKd3z2GXKhW2VXLh", // ENS text record
  "wrapscan.io/polywrap/ens-contenthash-uri-resolver@1.0",
  "wrapscan.io/polywrap/ens-ipfs-contenthash-uri-resolver@1.0",
];

// Embedded here, the original is also hosted on wrapscan.io
const GITHUB_RESOLVER = Sys.bundle.githubResolver.uri;
const GITHUB_RESOLVER_DIR = path.join(
  __dirname,
  "../../../embeds/github-uri-resolver"
);

function removeResolver(builder: ClientConfigBuilder, uri: string): void {
  builder.removeInterfaceImplementation(
    ExtendableUriResolver.defaultExtInterfaceUris[0].uri,
    uri
  );
}

/**
 * The default client config. Without `internet`, only local URIs, embedded
 * wraps and the local IPFS gateway can be resolved
 */
export function getDefaultClientConfigBuilder(
  internet = false
): ClientConfigBuilder {
  const builder = new PolywrapClientConfigBuilder().addDefaults();

  WRAPSCAN_HOSTED_RESOLVERS.forEach((uri) => removeResolver(builder, uri));

  if (internet) {
    builder.setPackage(
      GITHUB_RESOLVER,
      WasmPackage.from(
        fs.readFileSync(path.join(GITHUB_RESOLVER_DIR, "wrap.info")),
        fs.readFileSync(path.join(GITHUB_RESOLVER_DIR, "wrap.wasm"))
      )
    );
  } else {
    removeResolver(builder, GITHUB_RESOLVER);
    removeResolver(builder, Sys.bundle.httpResolver.uri);
    builder.addEnv(Sys.bundle.ipfsResolver.uri, {
      provider: ETH_ENS_IPFS_MODULE_CONSTANTS.ipfsProvider,
      fallbackProviders: [],
      retries: { tryResolveUri: 2, getFile: 2 },
    });
  }

  return builder;
}
