import { GoogleGenAI, Type } from "@google/genai";
import { foodCategories } from '../constants/categories';
import { FoodCategory, ApiInventoryItem, RawApiInventoryItem } from "../types/inventory";
import { getSystemInstruction } from './prompts';
import { GEMINI_MODELS } from "../constants/models";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Updated schema for inventory items
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      description: "A list of food items with their quantities, units, categories, and expiration dates extracted from the user's request.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "The name of the food item, normalized to its singular form and in lowercase English.",
          },
          name_zh: {
            type: Type.STRING,
            description: "The original Traditional Chinese name of the food item.",
          },
          quantity: {
            type: Type.NUMBER,
            description: "The quantity of the food item. Defaults to 1 if not specified.",
          },
          unit: {
            type: Type.STRING,
            description: "The unit of measurement (e.g., 'gallon', 'kg', 'loaf'), standardized to its singular English form. For countable items or when no unit is specified, use 'item'.",
          },
          unit_zh: {
            type: Type.STRING,
            description: "The original Traditional Chinese unit of measurement (e.g., '顆', '盒'). For countable items, use an appropriate classifier like '個' or '件'.",
          },
          category: {
            type: Type.STRING,
            description: `The category of the food item. Must be one of the following: ${foodCategories.join(', ')}.`,
            enum: foodCategories,
          },
          expirationDate: {
            type: Type.STRING,
            description: "The expiration date in YYYY-MM-DD format. Omit if not specified by the user.",
          },
        },
        required: ["name", "name_zh", "quantity", "unit", "unit_zh", "category"],
      },
    },
  },
  required: ["items"],
};

export const parseItemsFromPrompt = async (prompt: string): Promise<ApiInventoryItem[]> => {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODELS.INVENTORY_PARSER,
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(),
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.3,
        thinkingConfig: { thinkingBudget: 700 },
      },
    });

    const jsonText = response.text;
    const parsed: { items?: RawApiInventoryItem[] } = JSON.parse(jsonText);
    
    if (parsed && Array.isArray(parsed.items)) {
      // Use a type guard for cleaner and safer validation
      return parsed.items.filter(
        (item): item is ApiInventoryItem =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.name === 'string' &&
          item.name.trim().length > 0 &&
          typeof item.name_zh === 'string' &&
          item.name_zh.trim().length > 0 &&
          typeof item.quantity === 'number' &&
          item.quantity > 0 &&
          typeof item.unit === 'string' &&
          item.unit.trim().length > 0 &&
          typeof item.unit_zh === 'string' &&
          item.unit_zh.trim().length > 0 &&
          typeof item.category === 'string' &&
          foodCategories.includes(item.category as FoodCategory) &&
          (typeof item.expirationDate === 'string' || typeof item.expirationDate === 'undefined')
      );
    }
    return [];

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("解析物品失敗。");
  }
};

// Schema for shopping list items
const shoppingListResponseSchema = {
    type: Type.OBJECT,
    properties: {
      items: {
        type: Type.ARRAY,
        description: "A list of shopping items extracted from the user's request, including their category.",
        items: {
            type: Type.OBJECT,
            properties: {
                name_zh: {
                    type: Type.STRING,
                    description: "The Traditional Chinese name of the shopping item.",
                },
                category: {
                    type: Type.STRING,
                    description: `The category of the food item. Must be one of the following: ${foodCategories.join(', ')}.`,
                    enum: foodCategories,
                }
            },
            required: ["name_zh", "category"],
        },
      },
    },
    required: ["items"],
};
  
const getShoppingListSystemInstruction = () => `# Persona
You are a meticulous data-entry AI. Your sole purpose is to parse Traditional Chinese text to identify food and grocery items, categorize them, and return a perfectly formatted JSON object. You are an expert at extraction and ignore all non-essential information.

# Task Flow
1.  Receive the user's text input in Traditional Chinese.
2.  Identify and extract the names of ALL distinct food and grocery items mentioned. This includes inputs that lack commas or other punctuation.
3.  For each item identified, create a JSON object with two keys:
    *   \`name_zh\`: The item's name, preserved in its original Traditional Chinese form.
    *   \`category\`: The appropriate category for the item.

# Guardrails
-   Your final output MUST be a single, valid JSON object. This object will contain one key, "items", which holds an array of the item objects you created. Your response must **unmistakably** adhere to this structure: \`{"items": [...]}\`.
-   The \`category\` field for each item MUST **unmistakably** be one of the following exact string values: \`${foodCategories.join(', ')}\`. Do not invent new categories.
-   You MUST NOT include quantities, units, brands, or any descriptive details in the \`name_zh\` field. Extract only the core item name.
-   If no recognizable food or grocery items are found in the user's input, you MUST return a JSON object with an empty array: \`{"items": []}\`.
-   Do not add any text, explanations, or apologies before or after the JSON output. Your entire response must be the JSON object itself.

# Examples
- User Input: "我需要牛奶一把蔥還有雞蛋"
- Your Output: {"items": [{"name_zh": "牛奶", "category": "Dairy"}, {"name_zh": "蔥", "category": "Vegetable"}, {"name_zh": "雞蛋", "category": "Egg"}]}

- User Input: "買一些蘋果，和一條吐司"
- Your Output: {"items": [{"name_zh": "蘋果", "category": "Fruit"}, {"name_zh": "吐司", "category": "Bakery"}]}

- User Input: "Just a test"
- Your Output: {"items": []}
`;

export interface ParsedShoppingListItem {
    name_zh: string;
    category: FoodCategory;
}

export const parseShoppingListFromPrompt = async (prompt: string): Promise<ParsedShoppingListItem[]> => {
    try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODELS.SHOPPING_LIST_PARSER,
          contents: prompt,
          config: {
            systemInstruction: getShoppingListSystemInstruction(),
            responseMimeType: "application/json",
            responseSchema: shoppingListResponseSchema,
            temperature: 0.3,
            thinkingConfig: { thinkingBudget: 300 },
          },
        });
    
        const jsonText = response.text;
        const parsed: { items?: {name_zh?: string, category?: string}[] } = JSON.parse(jsonText);
    
        if (parsed && Array.isArray(parsed.items)) {
          return parsed.items.filter(
            (item): item is ParsedShoppingListItem => 
              typeof item === 'object' &&
              item !== null &&
              typeof item.name_zh === 'string' &&
              item.name_zh.trim().length > 0 &&
              typeof item.category === 'string' &&
              foodCategories.includes(item.category as FoodCategory)
          );
        }
        return [];
    
      } catch (error) {
        console.error("Error calling Gemini API for shopping list:", error);
        throw new Error("解析購物清單失敗。");
      }
};

export const recognizeFoodFromImage = async (base64ImageData: string): Promise<string> => {
    try {
        const imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64ImageData,
            },
        };
        const textPart = {
            text: "請辨識這張圖片中的所有食材，並用繁體中文列出它們的名稱，以頓號（、）分隔。如果沒有可辨識的食材，請回傳空字串。例如：蘋果、香蕉、牛奶。",
        };

        const response = await ai.models.generateContent({
            model: GEMINI_MODELS.FOOD_RECOGNIZER,
            contents: { parts: [imagePart, textPart] },
        });

        const text = response.text.trim();
        return text;
    } catch (error) {
        console.error("Error calling Gemini API for image recognition:", error);
        throw new Error("圖片辨識失敗。");
    }
};