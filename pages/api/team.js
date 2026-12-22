import { handleEntity } from "../../lib/store";

export default function handler(req, res) {
  return handleEntity(req, res, {
    table: "cos_team",
    idPrefix: "t",
    fields: [
      { client: "name", col: "name" },
      { client: "email", col: "email" },
      { client: "role", col: "role" },
      { client: "commissionRate", col: "commission_rate", type: "num" },
    ],
  });
}
