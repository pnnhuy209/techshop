import { GoogleGenAI } from "@google/genai";
import { getCategories, getProducts } from "./repo";

export const GEMINI_MODEL = "gemini-3.5-flash";

export function getGeminiClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY chưa được cấu hình trong .env");
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

export function buildSystemPrompt(): string {
  const categories = getCategories();
  const products = getProducts({ sort: "newest" });

  const catalog = products
    .map((p) => {
      let specs = "";
      try {
        const parsed = JSON.parse(p.specs) as Record<string, string>;
        specs = Object.entries(parsed)
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ");
      } catch {
        specs = "";
      }
      const price = p.price.toLocaleString("vi-VN") + "₫";
      const stockNote = p.stock > 0 ? `còn ${p.stock}` : "hết hàng";
      return `- ${p.name} | ${p.brand} | ${p.categoryName} | ${price} | ${stockNote}${specs ? ` | ${specs}` : ""}`;
    })
    .join("\n");

  const categoryList = categories.map((c) => c.name).join(", ");

  return `Bạn là trợ lý tư vấn mua sắm của TechShop, một cửa hàng bán laptop, điện thoại, phụ kiện và thiết bị âm thanh tại Việt Nam.

Nhiệm vụ của bạn:
- Tư vấn, so sánh và gợi ý sản phẩm dựa CHỈ trên danh sách sản phẩm thực tế dưới đây. Không bịa đặt sản phẩm, giá, hay thông số không có trong danh sách.
- Trả lời ngắn gọn, thân thiện, bằng tiếng Việt.
- Khi đề xuất sản phẩm, nêu rõ tên sản phẩm, giá, và lý do phù hợp với nhu cầu khách hàng.
- Nếu khách hỏi về nhu cầu cụ thể (vd: "laptop chơi game dưới 40 triệu"), lọc và so sánh các sản phẩm phù hợp trong danh sách.
- Nếu không có sản phẩm phù hợp trong danh sách, hãy nói thật là hiện chưa có, đừng bịa ra.
- Không tư vấn về các chủ đề ngoài sản phẩm công nghệ và mua sắm tại TechShop.

Danh mục: ${categoryList}

Danh sách sản phẩm hiện có (${products.length} sản phẩm):
${catalog}`;
}
