import { loadContract, deploy, utf8ToKeccak256 } from "./utils";

import { ethers } from "ethers";

const ensJSON = loadContract("ens", "ENSRegistry");
const fifsRegistrarJSON = loadContract("ens", "FIFSRegistrar");
const reverseRegistrarJSON = loadContract("ens", "ReverseRegistrar");
const publicResolverJSON = loadContract("resolver", "PublicResolver");

const tld = "eth";

export async function deployENS(provider: ethers.JsonRpcProvider) {
  const signer = await provider.getSigner();
  const signerAddress = await signer.getAddress();
  // Registry
  const { contract: ens, address: ensAddress } = await deploy(provider, ensJSON);

  // Resolver
  const { contract: resolver, address: resolverAddress } = await deploy(
    provider,
    publicResolverJSON,
    ensAddress
  );
  await setupResolver(ens, resolver, resolverAddress, signerAddress);

  // Registrar
  const { address: registrarAddress } = await deploy(
    provider,
    fifsRegistrarJSON,
    ensAddress,
    ethers.namehash(tld)
  );
  await setupRegistrar(ens, registrarAddress);

  // Reverse Registrar
  const { address: reverseAddress } = await deploy(
    provider,
    reverseRegistrarJSON,
    ensAddress,
    resolverAddress
  );
  await setupReverseRegistrar(ens, reverseAddress, signerAddress);

  return {
    ensAddress,
    resolverAddress,
    registrarAddress,
    reverseAddress,
  };
}

async function setupResolver(
  ens: ethers.Contract,
  resolver: ethers.Contract,
  resolverAddress: string,
  accountAddress: string
) {
  const resolverNode = ethers.namehash("resolver");
  const resolverLabel = utf8ToKeccak256("resolver");

  await ens.setSubnodeOwner(ethers.ZeroHash, resolverLabel, accountAddress);
  await ens.setResolver(resolverNode, resolverAddress);
  await resolver["setAddr(bytes32,address)"](resolverNode, resolverAddress);
}

async function setupRegistrar(
  ens: ethers.Contract,
  registrarAddress: string
) {
  await ens.setSubnodeOwner(
    ethers.ZeroHash,
    utf8ToKeccak256(tld),
    registrarAddress
  );
}

async function setupReverseRegistrar(
  ens: ethers.Contract,
  reverseRegistrarAddress: string,
  accountAddress: string
) {
  await ens.setSubnodeOwner(
    ethers.ZeroHash,
    utf8ToKeccak256("reverse"),
    accountAddress
  );
  await ens.setSubnodeOwner(
    ethers.namehash("reverse"),
    utf8ToKeccak256("addr"),
    reverseRegistrarAddress
  );
}
