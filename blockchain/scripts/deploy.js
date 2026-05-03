const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting Identity Protocol Deployment...");
  
  const Identity = await hre.ethers.getContractFactory("Identity");
  const contract = await Identity.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();

  // ✅ Use the Hardhat artifact ABI directly (correct Solidity 0.8.x format)
  // instead of contract.interface.formatJson() which produces a legacy format
  // that causes "unrecognized-selector" errors in ethers.js v6.
  const artifactPath = path.join(
    __dirname,
    "../artifacts/contracts/Identity.sol/Identity.json"
  );
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const abi = artifact.abi;

  console.log("-----------------------------------------");
  console.log("✅ Identity Contract Deployed!");
  console.log(`📍 Address: ${address}`);
  console.log("-----------------------------------------");

  const metadata = { address, abi };

  // Define target paths for synchronization
  const sharedDir = path.join(__dirname, "../../shared");
  const backendConfig = path.join(__dirname, "../../backend/config");
  const frontendConfig = path.join(__dirname, "../../frontend/src/config");

  // Create directories if they don't exist
  [sharedDir, backendConfig, frontendConfig].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  // Write to all locations
  const filename = "contract-info.json";
  const addressFilename = "contractAddress.json";
  const content = JSON.stringify(metadata, null, 2);
  const addressContent = JSON.stringify({ address }, null, 2);

  // Sync full metadata
  fs.writeFileSync(path.join(sharedDir, filename), content);
  fs.writeFileSync(path.join(backendConfig, filename), content);
  fs.writeFileSync(path.join(frontendConfig, filename), content);

  // Save contract address into frontend/src/contractAddress.json
  const frontendSrc = path.join(__dirname, "../../frontend/src");
  fs.writeFileSync(path.join(frontendSrc, addressFilename), addressContent);

  console.log("📂 ABI (from Hardhat artifact) synchronized to Backend and Frontend.");
  console.log(`📄 Address saved to frontend/src/${addressFilename}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
