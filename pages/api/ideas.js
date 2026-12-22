import { handleEntity } from "../../lib/store";

export default function handler(req, res) {
  return handleEntity(req, res, {
    table: "cos_ideas",
    idPrefix: "i",
    fields: [
      { client: "title", col: "title" },
      { client: "niche", col: "niche" },
      { client: "score", col: "score", type: "num" },
    ],
  });
}
