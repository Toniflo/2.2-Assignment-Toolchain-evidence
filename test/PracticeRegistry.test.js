const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PracticeRegistry", function () {
  async function deployFixture() {
    const [owner, otherAccount] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("PracticeRegistry");
    const registry = await Factory.deploy();
    await registry.waitForDeployment();
    return { registry, owner, otherAccount };
  }

  it("sets the deployer as the owner", async function () {
    const { registry, owner } = await deployFixture();
    expect(await registry.owner()).to.equal(owner.address);
  });

  it("registers and verifies a record hash", async function () {
    const { registry, owner } = await deployFixture();
    const hash = ethers.keccak256(ethers.toUtf8Bytes("BATCH-001|420kg|Arabica"));

    await expect(registry.registerRecord("BATCH-001", hash))
      .to.emit(registry, "RecordRegistered");

    expect(await registry.verifyRecord("BATCH-001", hash)).to.equal(true);
    const wrongHash = ethers.keccak256(ethers.toUtf8Bytes("BATCH-001|999kg|Arabica"));
    expect(await registry.verifyRecord("BATCH-001", wrongHash)).to.equal(false);

    const rec = await registry.getRecord("BATCH-001");
    expect(rec.submittedBy).to.equal(owner.address);
    expect(rec.exists).to.equal(true);
  });

  it("rejects duplicate record IDs", async function () {
    const { registry } = await deployFixture();
    const hash = ethers.keccak256(ethers.toUtf8Bytes("BATCH-002"));
    await registry.registerRecord("BATCH-002", hash);

    await expect(registry.registerRecord("BATCH-002", hash))
      .to.be.revertedWith("PracticeRegistry: record already exists");
  });

  it("blocks non-owners from registering records", async function () {
    const { registry, otherAccount } = await deployFixture();
    const hash = ethers.keccak256(ethers.toUtf8Bytes("BATCH-003"));

    await expect(registry.connect(otherAccount).registerRecord("BATCH-003", hash))
      .to.be.revertedWith("PracticeRegistry: caller is not the owner");
  });
});
