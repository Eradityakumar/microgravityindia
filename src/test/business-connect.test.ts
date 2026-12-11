import { describe, expect, it } from "vitest";
import {
  bcSlots,
  bcTables,
  matchScore,
  meetingIcs,
  needsReview,
  pickSchedule,
} from "@/lib/business-connect";

describe("Business Connect rules", () => {
  it("holds defence and security profiles for review", () => {
    expect(needsReview(["Defence"], [])).toBe(true);
    expect(needsReview(["Biotechnology"], ["Robotics"])).toBe(false);
  });
  it("scores complementary profiles above unrelated ones", () => {
    const me = {
      sectors: ["Robotics"],
      interests: ["Deep-tech investment"],
      availability: [bcSlots[0]!],
    };
    const investor = {
      sectors: ["Deep-tech investment"],
      interests: ["Robotics"],
      availability: [bcSlots[0]!],
    };
    const other = { sectors: ["Pharmaceuticals"], interests: ["Biotechnology"], availability: [] };
    expect(matchScore(me, investor)).toBe(85);
    expect(matchScore(me, other)).toBe(0);
  });
  it("schedules the first shared free slot and lowest free table", () => {
    const [a, b, c] = bcSlots as [string, string, string];
    expect(
      pickSchedule({ availA: [a, b, c], availB: [b, c], busy: [b], tablesTaken: { [c]: [1, 2] } }),
    ).toEqual({ slot: c, table: 3 });
  });
  it("never double-books beyond the table count", () => {
    const s = bcSlots[0]!;
    const full = Array.from({ length: bcTables }, (_, i) => i + 1);
    expect(
      pickSchedule({ availA: [s], availB: [s], busy: [], tablesTaken: { [s]: full } }),
    ).toBeNull();
  });
  it("strips CR/LF/comma/semicolon characters from ICS meeting titles", () => {
    const ics = meetingIcs({
      id: "test-1",
      slot: bcSlots[0]!,
      table: 1,
      title: "Partner\r\nATTENDEE:evil;test",
    });
    expect(ics).toContain("SUMMARY:Partner  ATTENDEE:evil test");
    expect(ics).not.toContain("\nATTENDEE:evil");
  });
});
