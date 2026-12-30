import { BindOutput, BindOptions } from "../types";
import { Args_generateBindings, GenerateBindingFn, Output } from "./types";

import {
  PolywrapClient,
  ExtendableUriResolver,
  PolywrapClientConfigBuilder,
} from "@polywrap/client-js";
import { WasmWrapper } from "@polywrap/wasm-js";
import { OutputEntry } from "@polywrap/os-js";
import fs from "fs";
import path from "path";

// Binding generators shipped with this package, so codegen works offline.
// The same relative path is valid from both src/bindings and build/bindings
const EMBEDS_DIR = path.join(__dirname, "../../embeds");

// Custom generators are resolved by the caller's client, or with the defaults
// minus the resolvers which have to be downloaded before they can be used
export function getGenerateBindingFn(uri: string): GenerateBindingFn {
  return async (options: BindOptions) => {
    return invokeBindgenWrap(
      options.client || createDefaultClient(),
      uri,
      options
    );
  };
}

function createDefaultClient(): PolywrapClient {
  const builder = new PolywrapClientConfigBuilder().addDefaults();
  for (const resolver of [
    "wrapscan.io/polywrap/github-uri-resolver@1.0",
    "https://wraps.wrapscan.io/r/polywrap/wrapscan-uri-resolver@1.0",
    "ipfs/QmdYoDrXPxgjSoWuSWirWYxU5BLtpGVKd3z2GXKhW2VXLh",
    "wrapscan.io/polywrap/ens-contenthash-uri-resolver@1.0",
    "wrapscan.io/polywrap/ens-ipfs-contenthash-uri-resolver@1.0",
  ]) {
    builder.removeInterfaceImplementation(
      ExtendableUriResolver.defaultExtInterfaceUris[0].uri,
      resolver
    );
  }
  return new PolywrapClient(builder.build());
}

export function getEmbeddedGenerateBindingFn(name: string): GenerateBindingFn {
  return async (options: BindOptions) => {
    const dir = path.join(EMBEDS_DIR, name);
    const wrapper = await WasmWrapper.from(
      await fs.promises.readFile(path.join(dir, "wrap.info")),
      await fs.promises.readFile(path.join(dir, "wrap.wasm"))
    );
    const uri = `wrap://embed/${name}-abi-bindgen`;
    const config = new PolywrapClientConfigBuilder()
      .setWrapper(uri, wrapper)
      .build();

    return invokeBindgenWrap(new PolywrapClient(config), uri, options);
  };
}

async function invokeBindgenWrap(
  client: PolywrapClient,
  uri: string,
  options: BindOptions
): Promise<BindOutput> {
  const args: Args_generateBindings = {
    wrapInfo: {
      version: options.wrapInfo.version,
      name: options.wrapInfo.name,
      type: options.wrapInfo.type,
      abi: JSON.stringify(options.wrapInfo.abi),
    },
    context: options.config ? JSON.stringify(options.config) : undefined,
  };

  const result = await client.invoke<Output>({
    uri,
    method: "generateBindings",
    args: args as unknown as Record<string, unknown>,
  });
  if (!result.ok) throw result.error;
  const output = result.value;

  return {
    output: { entries: toOutputEntries(output) },
    outputDirAbs: options.outputDirAbs,
  };
}

function toOutputEntries(output: Output): OutputEntry[] {
  const entries: OutputEntry[] = [];
  output.files.forEach((file) => {
    entries.push({
      type: "File",
      name: file.name,
      data: file.data,
    });
  });
  output.dirs.forEach((dir) => {
    entries.push({
      type: "Directory",
      name: dir.name,
      data: toOutputEntries(dir),
    });
  });
  return entries;
}
