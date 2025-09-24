import { describe, it, expect, beforeEach } from "vitest";
import { asciiCV, stringUtf8CV, uintCV, intCV } from "@stacks/transactions";

const ERR_NOT_AUTHORIZED = 100;
const ERR_INVALID_PRODUCT_ID = 101;
const ERR_INVALID_ORIGIN = 102;
const ERR_INVALID_HARVEST_DATE = 103;
const ERR_INVALID_INITIAL_TEMP = 104;
const ERR_INVALID_INITIAL_HUMIDITY = 105;
const ERR_BATCH_ALREADY_EXISTS = 106;
const ERR_BATCH_NOT_FOUND = 107;
const ERR_INVALID_INITIAL_PH = 110;
const ERR_INVALID_BATCH_SIZE = 111;
const ERR_MAX_BATCHES_EXCEEDED = 114;
const ERR_INVALID_UPDATE_PARAM = 113;
const ERR_AUTHORITY_NOT_VERIFIED = 109;
const ERR_INVALID_BATCH_TYPE = 115;
const ERR_INVALID_QUALITY_GRADE = 116;
const ERR_INVALID_STORAGE_CONDITION = 117;
const ERR_INVALID_LOCATION = 118;
const ERR_INVALID_CERTIFICATION = 119;
const ERR_INVALID_EXPIRY_DATE = 121;
const ERR_INVALID_SUPPLIER_ID = 122;
const ERR_INVALID_PRODUCT_CATEGORY = 123;
const ERR_INVALID_WEIGHT = 124;
const ERR_INVALID_VOLUME = 125;

interface Batch {
  productId: string;
  origin: string;
  harvestDate: number;
  initialTemp: number;
  initialHumidity: number;
  initialPh: number;
  batchSize: number;
  timestamp: number;
  producer: string;
  batchType: string;
  qualityGrade: number;
  storageCondition: string;
  location: string;
  certification: string;
  status: boolean;
  expiryDate: number;
  supplierId: string;
  productCategory: string;
  weight: number;
  volume: number;
}

interface BatchUpdate {
  updateOrigin: string;
  updateHarvestDate: number;
  updateTimestamp: number;
  updater: string;
  updateBatchSize: number;
}

interface Result<T> {
  ok: boolean;
  value: T;
}

class BatchRegistryMock {
  state: {
    nextBatchId: number;
    maxBatches: number;
    registrationFee: number;
    authorityContract: string | null;
    batches: Map<number, Batch>;
    batchUpdates: Map<number, BatchUpdate>;
    batchesByProductId: Map<string, number>;
  } = {
    nextBatchId: 0,
    maxBatches: 1000000,
    registrationFee: 500,
    authorityContract: null,
    batches: new Map(),
    batchUpdates: new Map(),
    batchesByProductId: new Map(),
  };
  blockHeight: number = 0;
  caller: string = "ST1TEST";
  authorities: Set<string> = new Set(["ST1TEST"]);
  stxTransfers: Array<{ amount: number; from: string; to: string | null }> = [];

  constructor() {
    this.reset();
  }

  reset() {
    this.state = {
      nextBatchId: 0,
      maxBatches: 1000000,
      registrationFee: 500,
      authorityContract: null,
      batches: new Map(),
      batchUpdates: new Map(),
      batchesByProductId: new Map(),
    };
    this.blockHeight = 0;
    this.caller = "ST1TEST";
    this.authorities = new Set(["ST1TEST"]);
    this.stxTransfers = [];
  }

  isVerifiedAuthority(principal: string): Result<boolean> {
    return { ok: true, value: this.authorities.has(principal) };
  }

  setAuthorityContract(contractPrincipal: string): Result<boolean> {
    if (contractPrincipal === "SP000000000000000000002Q6VF78") {
      return { ok: false, value: false };
    }
    if (this.state.authorityContract !== null) {
      return { ok: false, value: false };
    }
    this.state.authorityContract = contractPrincipal;
    return { ok: true, value: true };
  }

  setRegistrationFee(newFee: number): Result<boolean> {
    if (!this.state.authorityContract) return { ok: false, value: false };
    this.state.registrationFee = newFee;
    return { ok: true, value: true };
  }

  registerBatch(
    productId: string,
    origin: string,
    harvestDate: number,
    initialTemp: number,
    initialHumidity: number,
    initialPh: number,
    batchSize: number,
    batchType: string,
    qualityGrade: number,
    storageCondition: string,
    location: string,
    certification: string,
    expiryDate: number,
    supplierId: string,
    productCategory: string,
    weight: number,
    volume: number
  ): Result<number> {
    if (this.state.nextBatchId >= this.state.maxBatches) return { ok: false, value: ERR_MAX_BATCHES_EXCEEDED };
    if (!productId || productId.length > 64) return { ok: false, value: ERR_INVALID_PRODUCT_ID };
    if (!origin || origin.length > 128) return { ok: false, value: ERR_INVALID_ORIGIN };
    if (harvestDate <= 0) return { ok: false, value: ERR_INVALID_HARVEST_DATE };
    if (initialTemp < -50 || initialTemp > 100) return { ok: false, value: ERR_INVALID_INITIAL_TEMP };
    if (initialHumidity > 100) return { ok: false, value: ERR_INVALID_INITIAL_HUMIDITY };
    if (initialPh < 0 || initialPh > 14) return { ok: false, value: ERR_INVALID_INITIAL_PH };
    if (batchSize <= 0) return { ok: false, value: ERR_INVALID_BATCH_SIZE };
    if (!["organic", "conventional", "gmo"].includes(batchType)) return { ok: false, value: ERR_INVALID_BATCH_TYPE };
    if (qualityGrade > 5) return { ok: false, value: ERR_INVALID_QUALITY_GRADE };
    if (!storageCondition || storageCondition.length > 64) return { ok: false, value: ERR_INVALID_STORAGE_CONDITION };
    if (!location || location.length > 128) return { ok: false, value: ERR_INVALID_LOCATION };
    if (certification.length > 64) return { ok: false, value: ERR_INVALID_CERTIFICATION };
    if (expiryDate <= this.blockHeight) return { ok: false, value: ERR_INVALID_EXPIRY_DATE };
    if (supplierId.length > 64) return { ok: false, value: ERR_INVALID_SUPPLIER_ID };
    if (!productCategory || productCategory.length > 32) return { ok: false, value: ERR_INVALID_PRODUCT_CATEGORY };
    if (weight <= 0) return { ok: false, value: ERR_INVALID_WEIGHT };
    if (volume <= 0) return { ok: false, value: ERR_INVALID_VOLUME };
    if (!this.isVerifiedAuthority(this.caller).value) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (this.state.batchesByProductId.has(productId)) return { ok: false, value: ERR_BATCH_ALREADY_EXISTS };
    if (!this.state.authorityContract) return { ok: false, value: ERR_AUTHORITY_NOT_VERIFIED };

    this.stxTransfers.push({ amount: this.state.registrationFee, from: this.caller, to: this.state.authorityContract });

    const id = this.state.nextBatchId;
    const batch: Batch = {
      productId,
      origin,
      harvestDate,
      initialTemp,
      initialHumidity,
      initialPh,
      batchSize,
      timestamp: this.blockHeight,
      producer: this.caller,
      batchType,
      qualityGrade,
      storageCondition,
      location,
      certification,
      status: true,
      expiryDate,
      supplierId,
      productCategory,
      weight,
      volume,
    };
    this.state.batches.set(id, batch);
    this.state.batchesByProductId.set(productId, id);
    this.state.nextBatchId++;
    return { ok: true, value: id };
  }

  getBatch(id: number): Batch | null {
    return this.state.batches.get(id) || null;
  }

  updateBatch(id: number, updateOrigin: string, updateHarvestDate: number, updateBatchSize: number): Result<boolean> {
    const batch = this.state.batches.get(id);
    if (!batch) return { ok: false, value: false };
    if (batch.producer !== this.caller) return { ok: false, value: false };
    if (!updateOrigin || updateOrigin.length > 128) return { ok: false, value: false };
    if (updateHarvestDate <= 0) return { ok: false, value: false };
    if (updateBatchSize <= 0) return { ok: false, value: false };

    const updated: Batch = {
      ...batch,
      origin: updateOrigin,
      harvestDate: updateHarvestDate,
      batchSize: updateBatchSize,
      timestamp: this.blockHeight,
    };
    this.state.batches.set(id, updated);
    this.state.batchUpdates.set(id, {
      updateOrigin,
      updateHarvestDate,
      updateTimestamp: this.blockHeight,
      updater: this.caller,
      updateBatchSize,
    });
    return { ok: true, value: true };
  }

  getBatchCount(): Result<number> {
    return { ok: true, value: this.state.nextBatchId };
  }

  checkBatchExistence(productId: string): Result<boolean> {
    return { ok: true, value: this.state.batchesByProductId.has(productId) };
  }
}

describe("BatchRegistry", () => {
  let contract: BatchRegistryMock;

  beforeEach(() => {
    contract = new BatchRegistryMock();
    contract.reset();
  });

  it("registers a batch successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerBatch(
      "PROD001",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(result.ok).toBe(true);
    expect(result.value).toBe(0);

    const batch = contract.getBatch(0);
    expect(batch?.productId).toBe("PROD001");
    expect(batch?.origin).toBe("Farm A");
    expect(batch?.harvestDate).toBe(1695600000);
    expect(batch?.initialTemp).toBe(20);
    expect(batch?.initialHumidity).toBe(60);
    expect(batch?.initialPh).toBe(7);
    expect(batch?.batchSize).toBe(1000);
    expect(batch?.batchType).toBe("organic");
    expect(batch?.qualityGrade).toBe(5);
    expect(batch?.storageCondition).toBe("Cold Storage");
    expect(batch?.location).toBe("Location X");
    expect(batch?.certification).toBe("Cert001");
    expect(batch?.expiryDate).toBe(1727200000);
    expect(batch?.supplierId).toBe("SUP001");
    expect(batch?.productCategory).toBe("Fruits");
    expect(batch?.weight).toBe(500);
    expect(batch?.volume).toBe(200);
    expect(contract.stxTransfers).toEqual([{ amount: 500, from: "ST1TEST", to: "ST2TEST" }]);
  });

  it("rejects duplicate product ids", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerBatch(
      "PROD001",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    const result = contract.registerBatch(
      "PROD001",
      "Farm B",
      1695600000,
      25,
      70,
      6,
      2000,
      "conventional",
      4,
      "Dry Storage",
      "Location Y",
      "Cert002",
      1727200000,
      "SUP002",
      "Vegetables",
      1000,
      400
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_BATCH_ALREADY_EXISTS);
  });

  it("rejects non-authorized caller", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.caller = "ST2FAKE";
    contract.authorities = new Set();
    const result = contract.registerBatch(
      "PROD002",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_NOT_AUTHORIZED);
  });

  it("rejects batch registration without authority contract", () => {
    const result = contract.registerBatch(
      "PROD003",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_AUTHORITY_NOT_VERIFIED);
  });

  it("rejects invalid initial temp", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerBatch(
      "PROD004",
      "Farm A",
      1695600000,
      101,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_INITIAL_TEMP);
  });

  it("rejects invalid batch size", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerBatch(
      "PROD005",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      0,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_BATCH_SIZE);
  });

  it("rejects invalid batch type", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerBatch(
      "PROD006",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "invalid",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_BATCH_TYPE);
  });

  it("updates a batch successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerBatch(
      "PROD007",
      "Old Origin",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    const result = contract.updateBatch(0, "New Origin", 1700000000, 1500);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const batch = contract.getBatch(0);
    expect(batch?.origin).toBe("New Origin");
    expect(batch?.harvestDate).toBe(1700000000);
    expect(batch?.batchSize).toBe(1500);
    const update = contract.state.batchUpdates.get(0);
    expect(update?.updateOrigin).toBe("New Origin");
    expect(update?.updateHarvestDate).toBe(1700000000);
    expect(update?.updateBatchSize).toBe(1500);
    expect(update?.updater).toBe("ST1TEST");
  });

  it("rejects update for non-existent batch", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.updateBatch(99, "New Origin", 1700000000, 1500);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("rejects update by non-producer", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerBatch(
      "PROD008",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    contract.caller = "ST3FAKE";
    const result = contract.updateBatch(0, "New Origin", 1700000000, 1500);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("sets registration fee successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.setRegistrationFee(1000);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.registrationFee).toBe(1000);
    contract.registerBatch(
      "PROD009",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(contract.stxTransfers).toEqual([{ amount: 1000, from: "ST1TEST", to: "ST2TEST" }]);
  });

  it("rejects registration fee change without authority contract", () => {
    const result = contract.setRegistrationFee(1000);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("returns correct batch count", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerBatch(
      "PROD010",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    contract.registerBatch(
      "PROD011",
      "Farm B",
      1695600000,
      25,
      70,
      6,
      2000,
      "conventional",
      4,
      "Dry Storage",
      "Location Y",
      "Cert002",
      1727200000,
      "SUP002",
      "Vegetables",
      1000,
      400
    );
    const result = contract.getBatchCount();
    expect(result.ok).toBe(true);
    expect(result.value).toBe(2);
  });

  it("checks batch existence correctly", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerBatch(
      "PROD012",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    const result = contract.checkBatchExistence("PROD012");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const result2 = contract.checkBatchExistence("NONEXISTENT");
    expect(result2.ok).toBe(true);
    expect(result2.value).toBe(false);
  });
  
  it("rejects batch registration with empty product id", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerBatch(
      "",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_PRODUCT_ID);
  });

  it("rejects batch registration with max batches exceeded", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.state.maxBatches = 1;
    contract.registerBatch(
      "PROD014",
      "Farm A",
      1695600000,
      20,
      60,
      7,
      1000,
      "organic",
      5,
      "Cold Storage",
      "Location X",
      "Cert001",
      1727200000,
      "SUP001",
      "Fruits",
      500,
      200
    );
    const result = contract.registerBatch(
      "PROD015",
      "Farm B",
      1695600000,
      25,
      70,
      6,
      2000,
      "conventional",
      4,
      "Dry Storage",
      "Location Y",
      "Cert002",
      1727200000,
      "SUP002",
      "Vegetables",
      1000,
      400
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_MAX_BATCHES_EXCEEDED);
  });

  it("sets authority contract successfully", () => {
    const result = contract.setAuthorityContract("ST2TEST");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.authorityContract).toBe("ST2TEST");
  });

  it("rejects invalid authority contract", () => {
    const result = contract.setAuthorityContract("SP000000000000000000002Q6VF78");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });
});