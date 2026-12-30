import { loadContract, utf8ToKeccak256 } from "./utils";

import { ethers } from "ethers";

const contentHash = require("content-hash");
const ensJSON = loadContract("ens", "ENSRegistry");
const fifsRegistrarJSON = loadContract("ens", "FIFSRegistrar");
const publicResolverJSON = loadContract("resolver", "PublicResolver");

interface RegisterArgs {
  provider: ethers.JsonRpcProvider;
  addresses: {
    ensAddress: string;
    registrarAddress: string;
    resolverAddress: string;
  };
  domain: string;
  cid: string;
}

export async function registerENS({
  provider,
  addresses: { ensAddress, registrarAddress, resolverAddress },
  domain,
  cid,
}: RegisterArgs) {
  const signer = await provider.getSigner();
  const signerAddress = await signer.getAddress();

  const ens = new ethers.Contract(ensAddress, ensJSON.abi, signer);

  const registrar = new ethers.Contract(
    registrarAddress,
    fifsRegistrarJSON.abi,
    signer
  );

  const resolver = new ethers.Contract(
    resolverAddress,
    publicResolverJSON.abi,
    signer
  );

  await registrar.register(
    utf8ToKeccak256(domain.replace(".eth", "")),
    signerAddress
  );

  await ens.setResolver(ethers.namehash(domain), resolverAddress);

  await resolver.setContenthash(
    ethers.namehash(domain),
    `0x${contentHash.fromIpfs(cid)}`,
    { gasLimit: 5000000 }
  );
}
