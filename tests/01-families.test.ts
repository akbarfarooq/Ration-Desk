import { describe, expect, it } from "vitest";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type FamilyInput,
} from "../lib/ration-desk";

const base: FamilyInput = {
  name: "Ali Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 3,
  income: 24000,
};

function input(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return { ...base, ...overrides };
}

type Saved = { families: Family[] };

function hasMessage(result: { ok: boolean; error?: string }): boolean {
  return !result.ok && typeof result.error === "string" && result.error.length > 0;
}

describe("R1: head of family name", () => {
  it("R1-a accepts a name with three letters", () => {
    expect(createRationDesk().registerFamily(input({ name: "Ali" })).ok).toBe(true);
  });

  it("R1-b refuses a name with only two letters", () => {
    const result = createRationDesk().registerFamily(input({ name: "Al" }));
    expect(hasMessage(result)).toBe(true);
  });

  it("R1-c accepts a name with letters and spaces", () => {
    expect(createRationDesk().registerFamily(input({ name: "Ali Khan" })).ok).toBe(true);
  });

  it("R1-d refuses a name containing digits", () => {
    const result = createRationDesk().registerFamily(input({ name: "Ali123" }));
    expect(hasMessage(result)).toBe(true);
  });

  it("refuses an empty name and a name with only spaces", () => {
    const desk = createRationDesk();
    expect(hasMessage(desk.registerFamily(input({ name: "" })))).toBe(true);
    expect(hasMessage(desk.registerFamily(input({ name: "   " })))).toBe(true);
  });

  it("refuses symbols but accepts extra spaces between words", () => {
    const desk = createRationDesk();
    expect(hasMessage(desk.registerFamily(input({ name: "Ali-Khan" })))).toBe(true);
    expect(desk.registerFamily(input({ name: "Ali  Khan" })).ok).toBe(true);
  });
});

describe("R2: CNIC format", () => {
  it("R2-a accepts 42101-1234567-1", () => {
    expect(createRationDesk().registerFamily(input()).ok).toBe(true);
  });

  it("R2-b refuses a CNIC with only six middle digits", () => {
    const result = createRationDesk().registerFamily(input({ cnic: "42101-123456-1" }));
    expect(hasMessage(result)).toBe(true);
  });

  it("refuses a CNIC with spaces around the dashes", () => {
    const result = createRationDesk().registerFamily(input({ cnic: "42101 -1234567-1" }));
    expect(hasMessage(result)).toBe(true);
  });
});

describe("R3: phone format", () => {
  it("R3-a accepts 03001234567", () => {
    expect(createRationDesk().registerFamily(input()).ok).toBe(true);
  });

  it("R3-b refuses a ten-digit phone", () => {
    const result = createRationDesk().registerFamily(input({ phone: "0301234567" }));
    expect(hasMessage(result)).toBe(true);
  });

  it("R3-c refuses a phone that does not start with 03", () => {
    const result = createRationDesk().registerFamily(input({ phone: "04001234567" }));
    expect(hasMessage(result)).toBe(true);
  });

  it("refuses a phone containing letters", () => {
    const result = createRationDesk().registerFamily(input({ phone: "0300123456x" }));
    expect(hasMessage(result)).toBe(true);
  });
});

describe("R4: area", () => {
  for (const area of AREAS) {
    it(`R4-a accepts ${area}`, () => {
      expect(createRationDesk().registerFamily(input({ area })).ok).toBe(true);
    });
  }

  it("R4-b refuses an area outside the list", () => {
    const result = createRationDesk().registerFamily(input({ area: "Gulshan" }));
    expect(hasMessage(result)).toBe(true);
  });

  it("refuses a different spelling or case", () => {
    const result = createRationDesk().registerFamily(input({ area: "orangi" }));
    expect(hasMessage(result)).toBe(true);
  });
});

describe("R5: family members", () => {
  it("R5-a accepts 1 and 20 members", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(input({ members: 1 })).ok).toBe(true);
    expect(desk.registerFamily(input({ cnic: "42101-1234568-1", members: 20 })).ok).toBe(true);
  });

  it("R5-b refuses 0 and 21 members", () => {
    const desk = createRationDesk();
    expect(hasMessage(desk.registerFamily(input({ members: 0 })))).toBe(true);
    expect(hasMessage(desk.registerFamily(input({ members: 21 })))).toBe(true);
  });

  it("R5-c refuses a fractional number of members", () => {
    const result = createRationDesk().registerFamily(input({ members: 2.5 }));
    expect(hasMessage(result)).toBe(true);
  });
});

describe("R6: monthly income", () => {
  it("R6-a accepts an income of 0", () => {
    expect(createRationDesk().registerFamily(input({ income: 0 })).ok).toBe(true);
  });

  it("R6-b refuses a negative income", () => {
    const result = createRationDesk().registerFamily(input({ income: -1 }));
    expect(hasMessage(result)).toBe(true);
  });

  it("R6-c refuses a fractional income", () => {
    const result = createRationDesk().registerFamily(input({ income: 12.5 }));
    expect(hasMessage(result)).toBe(true);
  });

  it("accepts a large whole income", () => {
    expect(createRationDesk().registerFamily(input({ income: 500000 })).ok).toBe(true);
  });
});

describe("R7: duplicate CNIC", () => {
  it("R7-a accepts a CNIC that has not been registered", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(input()).ok).toBe(true);
    expect(desk.getFamily(base.cnic)?.name).toBe("Ali Khan");
  });

  it("R7-b refuses the same CNIC with the exact message and saves nothing more", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(input()).ok).toBe(true);
    const second = desk.registerFamily(input({ name: "Sara Ahmed", phone: "03009998888" }));
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error).toBe("CNIC already registered");
    expect(desk.getFamily(base.cnic)?.name).toBe("Ali Khan");
    expect((desk.getData() as Saved).families).toHaveLength(1);
  });
});

describe("R8: eligibility by income per person", () => {
  it("R8-a gives eligible for 24000 and 3 members", () => {
    const result = createRationDesk().registerFamily(input({ income: 24000, members: 3 }));
    expect(result.ok && result.status).toBe("eligible");
  });

  it("R8-b gives review for 30000 and 3 members", () => {
    const result = createRationDesk().registerFamily(input({ income: 30000, members: 3 }));
    expect(result.ok && result.status).toBe("review");
  });

  it("R8-c gives review for 36000 and 3 members", () => {
    const result = createRationDesk().registerFamily(input({ income: 36000, members: 3 }));
    expect(result.ok && result.status).toBe("review");
  });

  it("R8-d gives not eligible for 39000 and 3 members", () => {
    const result = createRationDesk().registerFamily(input({ income: 39000, members: 3 }));
    expect(result.ok && result.status).toBe("not_eligible");
  });

  it("treats 8000 exactly as eligible", () => {
    const result = createRationDesk().registerFamily(input({ income: 8000, members: 1 }));
    expect(result.ok && result.status).toBe("eligible");
  });

  it("handles the upper boundary and a zero income with 20 members", () => {
    const desk = createRationDesk();
    const atLimit = desk.registerFamily(input({ income: 12000, members: 1 }));
    expect(atLimit.ok && atLimit.status).toBe("review");

    const overLimit = desk.registerFamily(input({
      cnic: "42101-1234569-1", income: 12001, members: 1,
    }));
    expect(overLimit.ok && overLimit.status).toBe("not_eligible");

    const zero = desk.registerFamily(input({
      cnic: "42101-1234570-1", income: 0, members: 20,
    }));
    expect(zero.ok && zero.status).toBe("eligible");
  });
});

describe("R9: masked CNIC", () => {
  it("R9-a shows 42101-*******-1", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });
});

describe("R10: nothing is saved on a bad entry", () => {
  it("R10-a refuses the whole family and allows a later valid registration", () => {
    const desk = createRationDesk();
    const bad = desk.registerFamily(input({ members: 0 }));
    expect(hasMessage(bad)).toBe(true);
    expect(desk.getFamily(base.cnic)).toBeUndefined();
    expect((desk.getData() as Saved).families).toHaveLength(0);
    expect(desk.registerFamily(input()).ok).toBe(true);
  });
});

describe("desk contract", () => {
  it("two desks never share families", () => {
    const first = createRationDesk();
    const second = createRationDesk();
    first.registerFamily(input());
    expect(second.getFamily(base.cnic)).toBeUndefined();
  });

  it("a desk continues from saved data", () => {
    const first = createRationDesk();
    first.registerFamily(input());
    const second = createRationDesk(first.getData());
    expect(second.getFamily(base.cnic)?.name).toBe("Ali Khan");
    expect(second.registerFamily(input()).ok).toBe(false);
  });

  it("getData returns a copy that cannot change the desk", () => {
    const desk = createRationDesk();
    desk.registerFamily(input());
    const saved = desk.getData() as Saved;
    saved.families.length = 0;
    expect(desk.getFamily(base.cnic)).toBeDefined();
  });
});
