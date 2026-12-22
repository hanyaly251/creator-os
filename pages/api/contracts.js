import { handleEntity } from "../../lib/store";

export default function handler(req, res) {
  return handleEntity(req, res, {
    table: "cos_contracts",
    idPrefix: "c",
    fields: [
      { client: "title", col: "title" },
      { client: "partyB", col: "party_b" },
      { client: "terms", col: "terms" },
      { client: "commissionRate", col: "commission_rate", type: "num" },
    ],
  });
}
