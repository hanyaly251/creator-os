import { handleEntity } from "../../lib/store";

export default function handler(req, res) {
  return handleEntity(req, res, {
    table: "cos_payroll",
    idPrefix: "p",
    fields: [
      { client: "videoTitle", col: "video_title" },
      { client: "memberName", col: "member_name" },
      { client: "totalRevenue", col: "total_revenue", type: "num" },
      { client: "commissionRate", col: "commission_rate", type: "num" },
    ],
    extraCols: [{ client: "status", col: "status", value: "pending" }],
  });
}
