import { ethers } from "ethers";

interface ContractJson {
  abi: any;
  bytecode: string;
}

export function loadContract(
  modName: string,
  contractName: string
): ContractJson {
  if (modName === "ens") {
    const ens = require(`@ensdomains/ens`);
    return ens[contractName];
  }
  return require(`@ensdomains/${modName}/build/contracts/${contractName}`);
}

export async function deploy(
  provider: ethers.JsonRpcProvider,
  { abi, bytecode }: ContractJson,
  ...args: any[]
): Promise<{ contract: ethers.Contract; address: string }> {
  const factory = new ethers.ContractFactory(
    abi,
    bytecode,
    await provider.getSigner()
  );
  const contract = await factory.deploy(...args);
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  return { contract: contract as ethers.Contract, address };
}

export function utf8ToKeccak256(value: string): string {
  return ethers.keccak256(ethers.toUtf8Bytes(value));
}
